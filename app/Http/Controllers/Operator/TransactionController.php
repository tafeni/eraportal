<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Display operator's transactions with filtering.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;

        $transactions = Transaction::with(['taxpayer', 'operator'])
            ->where('operator_id', $operator->id)
            ->when($request->search, function ($query, $search) {
                $query->where('transaction_reference', 'like', "%{$search}%")
                    ->orWhere('punter_full_name', 'like', "%{$search}%")
                    ->orWhere('punter_email', 'like', "%{$search}%")
                    ->orWhere('punter_telephone', 'like', "%{$search}%")
                    ->orWhere('punter_bvn', 'like', "%{$search}%")
                    ->orWhere('punter_nin', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->date_from, function ($query, $dateFrom) {
                $query->where('transaction_date', '>=', $dateFrom);
            })
            ->when($request->date_to, function ($query, $dateTo) {
                $query->where('transaction_date', '<=', $dateTo);
            })
            ->when($request->period, function ($query, $period) {
                switch ($period) {
                    case 'today':
                        $query->whereDate('transaction_date', today());
                        break;
                    case 'week':
                        $query->whereBetween('transaction_date', [now()->startOfWeek(), now()->endOfWeek()]);
                        break;
                    case 'month':
                        $query->whereMonth('transaction_date', now()->month)
                              ->whereYear('transaction_date', now()->year);
                        break;
                }
            })
            ->when($request->tax_id_status, function ($query, $taxIdStatus) {
                if ($taxIdStatus === 'with_tax_id') {
                    $query->whereHas('taxpayer', function ($subQuery) {
                        $subQuery->whereNotNull('tax_id');
                    });
                } elseif ($taxIdStatus === 'without_tax_id') {
                    // Include transactions that either have no taxpayer OR have a taxpayer with NULL tax_id
                    $query->where(function ($subQuery) {
                        $subQuery->whereDoesntHave('taxpayer')
                                 ->orWhereHas('taxpayer', function ($taxpayerQuery) {
                                     $taxpayerQuery->whereNull('tax_id');
                                 });
                    });
                }
            })
            ->orderBy($request->sort ?? 'transaction_date', $request->direction ?? 'desc')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Operator/Transactions/Index', [
            'transactions' => $transactions,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to', 'period', 'tax_id_status', 'sort', 'direction']),
            'operator' => $operator,
            'stats' => [
                'total_winnings' => Transaction::where('operator_id', $operator->id)->sum('winning_amount'),
                'total_tax' => Transaction::where('operator_id', $operator->id)->sum('tax_amount'),
                'transaction_count' => Transaction::where('operator_id', $operator->id)->count(),
            ]
        ]);
    }

    /**
     * Show individual transaction details.
     */
    public function show(Transaction $transaction)
    {
        $user = Auth::user();
        
        if (!$user->isOperator() || $transaction->operator_id !== $user->operator->id) {
            abort(403, 'Access denied.');
        }

        $transaction->load(['taxpayer', 'operator']);

        return Inertia::render('Operator/Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }

    /**
     * Handle bulk upload of transactions via CSV file.
     */
    public function bulkUpload(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:csv,txt|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'File validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $file = $request->file('file');
            $path = $file->getRealPath();
            $records = array_map('str_getcsv', file($path));
            
            // Get headers from first row
            $headers = array_map('strtolower', $records[0]);
            
            // Remove header row
            array_shift($records);
            
            $requiredColumns = [
                'transaction_reference',
                'transaction_date',
                'winning_amount',
                'bet_amount',
                'punter_full_name',
                // tax_id is now optional
            ];
            
            // Validate headers
            $missingColumns = array_diff($requiredColumns, $headers);
            if (count($missingColumns) > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'CSV file is missing required columns',
                    'missing_columns' => array_values($missingColumns)
                ], 422);
            }
            
            $operator = $user->operator;
            $successCount = 0;
            $failedRecords = [];
            
            foreach ($records as $index => $record) {
                $rowNumber = $index + 2; // +2 because we removed header row and arrays are 0-indexed
                
                // Skip empty rows
                if (count(array_filter($record)) === 0) {
                    continue;
                }
                
                // Create associative array from record
                $data = [];
                foreach ($headers as $i => $header) {
                    $data[$header] = $record[$i] ?? null;
                }
                
                // Validate record data
                $recordValidator = Validator::make($data, [
                    'transaction_reference' => 'required|string|max:255',
                    'transaction_date' => 'required|date_format:Y-m-d',
                    'winning_amount' => 'required|numeric|min:0',
                    'bet_amount' => 'required|numeric|min:0',
                    'punter_full_name' => 'required|string|max:255',
                    'tax_id' => 'nullable|string|max:255', // Made optional
                ]);
                
                if ($recordValidator->fails()) {
                    $failedRecords[] = [
                        'row' => $rowNumber,
                        'data' => $data,
                        'errors' => $recordValidator->errors()->toArray()
                    ];
                    continue;
                }
                
                try {
                    // Calculate tax amount (5% of winning amount)
                    $taxAmount = $data['winning_amount'] * 0.05;
                    
                    // Check if transaction already exists
                    $existingTransaction = Transaction::where('transaction_reference', $data['transaction_reference'])
                        ->where('operator_id', $operator->id)
                        ->first();
                    
                    if ($existingTransaction) {
                        $failedRecords[] = [
                            'row' => $rowNumber,
                            'data' => $data,
                            'errors' => ['transaction_reference' => ['Transaction reference already exists']]
                        ];
                        continue;
                    }
                    
                    // Look up taxpayer by tax_id (if provided)
                    $taxpayer = null;
                    if (!empty($data['tax_id'])) {
                        $taxpayer = Taxpayer::where('tax_id', $data['tax_id'])->first();
                    }
                    
                    if (!$taxpayer) {
                        // Create taxpayer if not exists (same logic as TaxBillController)
                        $punterName = $data['punter_full_name'] ?? 'Unknown';
                        $nameParts = explode(' ', (string) $punterName, 2);
                        $firstName = $nameParts[0] ?? 'Unknown';
                        $lastName = $nameParts[1] ?? '';
                        
                        $taxpayer = Taxpayer::create([
                            'tax_id' => !empty($data['tax_id']) ? $data['tax_id'] : null,
                            'first_name' => $firstName,
                            'last_name' => $lastName,
                            'email' => $data['punter_email'] ?? null,
                            'phone' => $data['punter_telephone'] ?? null,
                            'status' => 'active',
                            'registration_date' => now(),
                        ]);
                        
                        // Ensure association between operator and taxpayer
                        if (!$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
                            $operator->taxpayers()->attach($taxpayer->id);
                        }
                    }
                    
                    // Create transaction
                    Transaction::create([
                        'transaction_reference' => $data['transaction_reference'],
                        'transaction_date' => $data['transaction_date'],
                        'winning_amount' => $data['winning_amount'],
                        'bet_amount' => $data['bet_amount'],
                        'tax_amount' => $taxAmount,
                        'punter_full_name' => $data['punter_full_name'],
                        'punter_email' => $data['punter_email'] ?? null,
                        'punter_telephone' => $data['punter_telephone'] ?? null,
                        'punter_bvn' => $data['punter_bvn'] ?? null,
                        'punter_nin' => $data['punter_nin'] ?? null,
                        'punter_gender' => $data['punter_gender'] ?? null,
                        'punter_contact_address' => $data['punter_contact_address'] ?? null,
                        'taxpayer_id' => $taxpayer->id,
                        'operator_id' => $operator->id,
                        'status' => 'pending',
                    ]);
                    
                    $successCount++;
                } catch (\Exception $e) {
                    Log::error('Bulk upload error: ' . $e->getMessage());
                    $failedRecords[] = [
                        'row' => $rowNumber,
                        'data' => $data,
                        'errors' => ['system' => [$e->getMessage()]]
                    ];
                }
            }
            
            $totalRecords = count($records);
            $failedCount = count($failedRecords);
            
            $result = [
                'success' => $failedCount === 0,
                'message' => "Processed $totalRecords records: $successCount successful, $failedCount failed",
                'total_records' => $totalRecords,
                'success_count' => $successCount,
                'failed_count' => $failedCount,
                'failed_records' => $failedRecords
            ];
            
            // Check if there are date format errors and highlight them specifically
            $hasDateFormatErrors = false;
            $dateFormatErrors = [];
            
            foreach ($failedRecords as $record) {
                if (isset($record['errors']['transaction_date'])) {
                    $hasDateFormatErrors = true;
                    $dateFormatErrors[] = [
                        'row' => $record['row'],
                        'value' => $record['data']['transaction_date'] ?? 'unknown',
                        'message' => 'Date must be in YYYY-MM-DD format'
                    ];
                }
            }
            
            if ($hasDateFormatErrors) {
                $result['date_format_errors'] = $dateFormatErrors;
            }
            
            return response()->json($result, $failedCount > 0 ? 422 : 200);
        } catch (\Exception $e) {
            \Log::error('CSV upload error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while processing the CSV file: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validate winner's taxpayer ID using e-tax API.
     */
    public function validateTaxpayer(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'nin' => 'required_without_all:bvn,tax_id|string',
            'bvn' => 'required_without_all:nin,tax_id|string', 
            'tax_id' => 'required_without_all:nin,bvn|string',
            'full_name' => 'required|string',
        ]);

        try {
            // Mock e-tax API call (replace with actual integration)
            $response = $this->callEtaxApi($request->only(['nin', 'bvn', 'tax_id', 'full_name']));
            
            if ($response['success']) {
                // Create or update taxpayer record
                $taxpayer = Taxpayer::updateOrCreate(
                    ['tax_id' => $response['data']['tax_id']],
                    [
                        'first_name' => $response['data']['first_name'],
                        'last_name' => $response['data']['last_name'],
                        'email' => $response['data']['email'] ?? null,
                        'phone' => $response['data']['phone'] ?? null,
                        'nin' => $request->nin,
                        'bvn' => $request->bvn,
                        'status' => 'active',
                    ]
                );

                return response()->json([
                    'success' => true,
                    'data' => [
                        'taxpayer' => $taxpayer,
                        'validation_status' => 'verified',
                        'etax_data' => $response['data']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Taxpayer validation failed',
                'errors' => $response['errors'] ?? []
            ], 422);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'API connection failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mock e-tax API call (replace with actual implementation).
     */
    private function callEtaxApi($data)
    {
        // Mock response - replace with actual e-tax API integration
        return [
            'success' => true,
            'data' => [
                'tax_id' => 'TAX' . strtoupper(substr(md5($data['full_name']), 0, 8)),
                'first_name' => explode(' ', $data['full_name'])[0],
                'last_name' => explode(' ', $data['full_name'], 2)[1] ?? '',
                'email' => strtolower(str_replace(' ', '.', $data['full_name'])) . '@example.com',
                'phone' => '080' . rand(10000000, 99999999),
                'verification_status' => 'verified'
            ]
        ];

        // Actual implementation would be:
        /*
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . config('services.etax.api_key'),
            'Content-Type' => 'application/json',
        ])->post(config('services.etax.base_url') . '/taxpayers/validate', $data);

        return $response->json();
        */
    }
}
