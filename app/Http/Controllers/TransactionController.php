<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use App\Models\Taxpayer;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TransactionController extends Controller
{
    /**
     * Display a listing of the transactions.
     */
    public function index(Request $request)
    {
        try {
            // Check if transactions table exists
            if (!Schema::hasTable('transactions')) {
                return Inertia::render('PlaceholderPage', [
                    'title' => 'Transactions',
                    'description' => 'The transactions table does not exist yet. Please run migrations to create it.',
                ]);
            }

            $query = Transaction::query()
                ->with(['taxpayer', 'operator']);

            // Filter by operator if user is an operator
            if (auth()->user()->isOperator()) {
                // Get the operator associated with the current user
                $operator = auth()->user()->operator;

                if ($operator) {
                    $query->where('operator_id', $operator->id);
                }
            }

            // Apply search filters if provided
            if ($request->has('search')) {
                $search = $request->input('search');
                $query->where(function ($q) use ($search) {
                    $q->where('transaction_reference', 'like', "%{$search}%")
                      ->orWhereHas('taxpayer', function ($q) use ($search) {
                          $q->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('tax_id', 'like', "%{$search}%");
                      })
                      ->orWhere('punter_full_name', 'like', "%{$search}%")
                      ->orWhere('punter_email', 'like', "%{$search}%")
                      ->orWhere('punter_telephone', 'like', "%{$search}%");
                });
            }

            $transactions = $query->latest()->paginate(10);

            return Inertia::render('Transactions/Index', [
                'transactions' => $transactions,
                'filters' => $request->only(['search']),
            ]);
        } catch (\Exception $e) {
            // Return a placeholder page with error information
            return Inertia::render('PlaceholderPage', [
                'title' => 'Transactions',
                'description' => 'There was an error loading the transactions page: ' . $e->getMessage(),
            ]);
        }
    }

    /**
     * Display the specified transaction.
     */
    public function show(Transaction $transaction)
    {
        $transaction->load(['operator', 'taxpayer', 'taxBill']);

        return Inertia::render('Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }

    /**
     * API endpoint to receive winning transactions from operators.
     */
    public function storeApi(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'rc_number' => 'required|string|exists:operators,rc_number',
            'taxpayer_tax_id' => 'required|string',
            'stake_amount' => 'required|numeric|min:0',
            'winning_amount' => 'required|numeric|min:0',
            'transaction_date' => 'required|date',
            'punter_name' => 'required|string',
            'punter_phone' => 'nullable|string',
            'punter_email' => 'nullable|email',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Find operator
        $operator = Operator::where('rc_number', $validated['rc_number'])->first();
        if (!$operator) {
            return response()->json(['error' => 'Operator not found'], 404);
        }

        // Find or create taxpayer
        $taxpayer = Taxpayer::firstOrCreate(
            ['tax_id' => $validated['taxpayer_tax_id']],
            [
                'name' => $validated['punter_name'],
                'email' => $validated['punter_email'] ?? null,
                'phone' => $validated['punter_phone'] ?? null,
                'status' => 'active',
            ]
        );

        // Calculate tax (5% of NET winnings: winning_amount - stake_amount)
        $taxRate = 0.05;
        $netWinnings = $validated['winning_amount'] - $validated['stake_amount'];
        $taxAmount = max(0, $netWinnings * $taxRate); // Ensure tax amount is not negative

        // Create transaction
        $transaction = Transaction::create([
            'operator_id' => $operator->id,
            'taxpayer_id' => $taxpayer->id,
            'stake_amount' => $validated['stake_amount'],
            'winning_amount' => $validated['winning_amount'],
            'tax_amount' => $taxAmount,
            'transaction_date' => Carbon::parse($validated['transaction_date']),
            'punter_name' => $validated['punter_name'],
            'punter_phone' => $validated['punter_phone'] ?? null,
            'punter_email' => $validated['punter_email'] ?? null,
            'status' => 'completed',
        ]);

        // Associate taxpayer with operator if not already
        if (!$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
            $operator->taxpayers()->attach($taxpayer->id);
        }

        // Ensure operator has a user account if it doesn't already
        $operatorUser = User::where('operator_id', $operator->id)->where('role', 'operator')->first();
        if (!$operatorUser) {
            $operatorUser = User::create([
                'name' => $operator->contact_person,
                'email' => $operator->email,
                'password' => Hash::make(Str::random(12)),
                'role' => 'operator',
                'active' => true,
                'operator_id' => $operator->id,
            ]);
        }

        return response()->json([
            'message' => 'Transaction created successfully',
            'transaction' => $transaction,
            'tax_amount' => $taxAmount,
        ]);
    }

    /**
     * Import transactions from CSV file.
     */
    public function import(Request $request)
    {
        // Debug log
        \Log::info('Starting CSV import');
        
        // Validate the uploaded file
        $validated = $request->validate([
            'csv_file' => 'required|file|mimes:csv,txt',
        ]);
        
        // Initialize error arrays
        $errors = [];
        $specificErrors = [
            'missing_fields' => [],
            'date_format' => [],
            'invalid_operator' => [],
            'non_numeric' => [],
            'taxpayer_error' => [],
            'transaction_error' => [],
        ];
        $successCount = 0;
        $errorCount = 0;

        try {
            // Open the CSV file
            $file = $request->file('csv_file');
            \Log::info('CSV file received: ' . $file->getClientOriginalName() . ', Size: ' . $file->getSize() . ' bytes');
            
            // Check if file is empty
            if ($file->getSize() == 0) {
                return redirect()->back()->with('error', 'The uploaded CSV file is empty.');
            }
            
            // Get the file contents
            $contents = file_get_contents($file->getPathname());
            \Log::info('File contents first 100 chars: ' . substr($contents, 0, 100));
            
            // Get the header row
            $handle = fopen($file->getPathname(), 'r');
            $header = fgetcsv($handle);
            
            if (!$header || count($header) <= 1) {
                \Log::error('CSV parsing error: Invalid header format');
                return redirect()->back()->with('error', 'The CSV file format is invalid. Please check that it is a properly formatted CSV file.');
            }
            
            \Log::info('CSV headers: ' . implode(', ', $header));
            
            // Define required columns
            $requiredColumns = [
                'rc_number',
                'tax_id',
                'transaction_reference',
                'bet_amount',
                'winning_amount',
                'transaction_date'
            ];
            
            // Check if all required columns are present
            $missingColumns = array_diff($requiredColumns, $header);
            if (!empty($missingColumns)) {
                return redirect()->back()->with('error', 'Missing required columns: ' . implode(', ', $missingColumns));
            }
            
            // Map column indexes
            $columnMap = array_flip($header);
            
            // Process each row
            $rowNumber = 1; // Start with 1 for header row
            
            // Begin transaction
            DB::beginTransaction();
            
            while (($row = fgetcsv($handle)) !== false) {
                $rowNumber++;
                
                // Skip empty rows
                if (empty(array_filter($row))) {
                    continue;
                }
                
                // Extract data from the row
                $operatorLicense = $row[$columnMap['rc_number']] ?? null;
                $taxpayerTaxId = $row[$columnMap['tax_id']] ?? null;
                $transactionReference = $row[$columnMap['transaction_reference']] ?? null;
                $betAmount = $row[$columnMap['bet_amount']] ?? null;
                $winningAmount = $row[$columnMap['winning_amount']] ?? null;
                $transactionDate = $row[$columnMap['transaction_date']] ?? null;
                
                // Extract punter details if available
                $punterName = $row[$columnMap['punter_full_name']] ?? null;
                $punterBvn = $row[$columnMap['punter_bvn']] ?? null;
                $punterNin = $row[$columnMap['punter_nin']] ?? null;
                $punterEmail = $row[$columnMap['punter_email']] ?? null;
                $punterPhone = $row[$columnMap['punter_telephone']] ?? null;
                $punterGender = $row[$columnMap['punter_gender']] ?? null;
                $punterAddress = $row[$columnMap['punter_contact_address']] ?? null;
                
                \Log::info("Processing row {$rowNumber}: operator={$operatorLicense}, tax_id={$taxpayerTaxId}, ref={$transactionReference}");
                
                // Validate required fields
                $missingFields = [];
                if (empty($operatorLicense)) $missingFields[] = 'rc_number';
                if (empty($taxpayerTaxId)) $missingFields[] = 'tax_id';
                if (empty($transactionReference)) $missingFields[] = 'transaction_reference';
                if (empty($betAmount)) $missingFields[] = 'bet_amount';
                if (empty($winningAmount)) $missingFields[] = 'winning_amount';
                if (empty($transactionDate)) $missingFields[] = 'transaction_date';
                
                if (!empty($missingFields)) {
                    $errors[] = "Row {$rowNumber}: Missing required fields: " . implode(', ', $missingFields);
                    $specificErrors['missing_fields'][] = "Row {$rowNumber}: " . implode(', ', $missingFields);
                    $errorCount++;
                    continue;
                }
                
                // Validate date format (YYYY-MM-DD)
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $transactionDate)) {
                    $errors[] = "Row {$rowNumber}: Invalid date format. Expected YYYY-MM-DD, got {$transactionDate}";
                    $specificErrors['date_format'][] = "Row {$rowNumber}: {$transactionDate}";
                    $errorCount++;
                    continue;
                }
                
                // Find operator by RC number
                $operator = Operator::where('rc_number', $operatorLicense)->first();
                \Log::info("Checking operator RC number: {$operatorLicense}, Found: " . ($operator ? 'Yes' : 'No'));
                
                if (!$operator) {
                    $errors[] = "Row {$rowNumber}: Operator with RC number {$operatorLicense} not found";
                    $specificErrors['invalid_operator'][] = "Row {$rowNumber}: {$operatorLicense}";
                    $errorCount++;
                    continue;
                }
                
                // Validate numeric fields
                if (!is_numeric($betAmount)) {
                    $errors[] = "Row {$rowNumber}: Bet amount must be numeric";
                    $specificErrors['non_numeric'][] = "Row {$rowNumber}: bet_amount = {$betAmount}";
                    $errorCount++;
                    continue;
                }
                
                if (!is_numeric($winningAmount)) {
                    $errors[] = "Row {$rowNumber}: Winning amount must be numeric";
                    $specificErrors['non_numeric'][] = "Row {$rowNumber}: winning_amount = {$winningAmount}";
                    $errorCount++;
                    continue;
                }

                // Find or create taxpayer
                try {
                    // Split the punter name into first and last name
                    $nameParts = explode(' ', $punterName, 2);
                    $firstName = $nameParts[0] ?? 'Unknown';
                    $lastName = $nameParts[1] ?? '';
                    
                    // Use current date for registration_date
                    $currentDate = now();
                    
                    $taxpayer = Taxpayer::firstOrCreate(
                        ['tax_id' => $taxpayerTaxId],
                        [
                            'first_name' => $firstName,
                            'last_name' => $lastName,
                            'email' => $punterEmail,
                            'phone' => $punterPhone,
                            'status' => 'active',
                            'registration_date' => $currentDate,
                        ]
                    );
                    
                    // Associate taxpayer with operator if not already associated
                    if (!$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
                        $operator->taxpayers()->attach($taxpayer->id);
                    }
                    
                } catch (\Exception $e) {
                    $errors[] = "Row {$rowNumber}: Error creating taxpayer: " . $e->getMessage();
                    $specificErrors['taxpayer_error'][] = "Row {$rowNumber}: {$e->getMessage()}";
                    $errorCount++;
                    continue;
                }

                // Create transaction
                try {
                    // Calculate tax amount (5% of winning amount)
                    $taxAmount = $winningAmount * 0.05;
                    
                    $transaction = new Transaction([
                        'transaction_reference' => $transactionReference,
                        'bet_amount' => $betAmount,
                        'winning_amount' => $winningAmount,
                        'tax_amount' => $taxAmount,
                        'transaction_date' => $transactionDate,
                        'status' => 'pending',
                        // Store punter details directly in the transaction
                        'punter_full_name' => $punterName,
                        'punter_bvn' => $punterBvn,
                        'punter_nin' => $punterNin,
                        'punter_email' => $punterEmail,
                        'punter_telephone' => $punterPhone,
                        'punter_gender' => $punterGender,
                        'punter_contact_address' => $punterAddress,
                    ]);
                    
                    // Associate with operator and taxpayer
                    $transaction->operator()->associate($operator);
                    $transaction->taxpayer()->associate($taxpayer);
                    
                    // Save the transaction
                    $transaction->save();
                    
                    $successCount++;
                } catch (\Exception $e) {
                    $errors[] = "Row {$rowNumber}: Error creating transaction: " . $e->getMessage();
                    $specificErrors['transaction_error'][] = "Row {$rowNumber}: {$e->getMessage()}";
                    $errorCount++;
                    continue;
                }
            }
            
            // Close the file
            fclose($handle);
            
            // Commit or rollback based on errors
            if ($successCount > 0) {
                DB::commit();
                \Log::info("CSV import successful: {$successCount} records imported");
                
                // Generate error summary
                $errorSummary = $this->generateErrorSummary($specificErrors);
                
                if ($errorCount > 0) {
                    // Some rows failed but some succeeded
                    \Log::warning("Import completed with {$successCount} successful records and {$errorCount} errors.");
                    \Log::warning('Errors: ' . json_encode($errors));
                    
                    return redirect()->back()
                        ->with('warning', "Import completed with {$successCount} successful records and {$errorCount} errors.")
                        ->with('errorSummary', $errorSummary)
                        ->with('importErrors', $errors);
                } else {
                    // All rows succeeded
                    return redirect()->back()->with('success', "Successfully imported {$successCount} transactions.");
                }
            } else {
                // All rows failed
                DB::rollBack();
                \Log::error('CSV import failed with errors: ' . json_encode($errors));
                \Log::error('Specific errors: ' . json_encode($specificErrors));
                
                // Generate error summary
                $errorSummary = $this->generateErrorSummary($specificErrors);
                
                return redirect()->back()
                    ->with('error', "Import failed. No transactions were imported due to errors.")
                    ->with('errorSummary', $errorSummary)
                    ->with('importErrors', $errors);
            }
            
        } catch (\Exception $e) {
            // Handle any unexpected errors
            DB::rollBack();
            return redirect()->back()->with('error', 'An error occurred during import: ' . $e->getMessage());
        }
    }
    
    /**
     * Generate a human-readable summary of import errors
     */
    private function generateErrorSummary($specificErrors)
    {
        $summary = [];
        
        if (!empty($specificErrors['missing_fields'])) {
            $summary[] = "Missing required fields in " . count($specificErrors['missing_fields']) . " rows";
        }
        
        if (!empty($specificErrors['date_format'])) {
            $summary[] = "Date format errors in " . count($specificErrors['date_format']) . " rows. Expected format: YYYY-MM-DD";
        }
        
        if (!empty($specificErrors['invalid_operator'])) {
            $licenses = array_map(function($error) {
                preg_match("/'([^']+)'/", $error, $matches);
                return $matches[1] ?? '';
            }, $specificErrors['invalid_operator']);
            $licenses = array_unique(array_filter($licenses));
            
            $summary[] = "Invalid operator RC numbers in " . count($specificErrors['invalid_operator']) . " rows: " . implode(', ', $licenses);
        }
        
        if (!empty($specificErrors['non_numeric'])) {
            $summary[] = "Non-numeric values for amount fields in " . count($specificErrors['non_numeric']) . " rows";
        }
        
        if (!empty($specificErrors['taxpayer_error'])) {
            $summary[] = "Taxpayer creation errors in " . count($specificErrors['taxpayer_error']) . " rows";
        }
        
        if (!empty($specificErrors['transaction_error'])) {
            $summary[] = "Transaction creation errors in " . count($specificErrors['transaction_error']) . " rows";
        }
        
        return $summary;
    }
}
