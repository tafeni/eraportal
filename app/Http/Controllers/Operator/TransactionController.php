<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Jobs\RegisterPayerIdJob;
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
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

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
     * Display all transactions for a specific taxpayer.
     */
    public function showTaxpayerTransactions(Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Get transactions for this taxpayer that belong to this operator
        $transactions = Transaction::where('taxpayer_id', $taxpayer->id)
            ->where('operator_id', $operator->id)
            ->with(['taxpayer'])
            ->orderBy('transaction_date', 'desc')
            ->paginate(15);

        // Calculate summary statistics for this taxpayer
        $stats = [
            'total_transactions' => $transactions->total(),
            'total_winnings' => Transaction::where('taxpayer_id', $taxpayer->id)
                ->where('operator_id', $operator->id)
                ->sum('winning_amount'),
            'total_tax' => Transaction::where('taxpayer_id', $taxpayer->id)
                ->where('operator_id', $operator->id)
                ->sum('tax_amount'),
            'total_bet' => Transaction::where('taxpayer_id', $taxpayer->id)
                ->where('operator_id', $operator->id)
                ->sum('bet_amount'),
        ];

        return Inertia::render('Operator/Transactions/TaxpayerTransactions', [
            'taxpayer' => $taxpayer,
            'transactions' => $transactions,
            'stats' => $stats,
            'operator' => $operator
        ]);
    }

    /**
     * Show individual transaction details.
     */
    public function show(Transaction $transaction)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        // Verify the transaction belongs to this operator
        if ($transaction->operator_id !== $operator->id) {
            abort(403, 'Access denied.');
        }

        $transaction->load(['taxpayer', 'operator']);

        // Get punter's transaction history
        $punterTransactions = collect();
        $punterSummary = [
            'total_transactions' => 0,
            'total_bet_amount' => 0,
            'total_winning_amount' => 0,
            'total_tax_amount' => 0
        ];

        // Find transactions by punter identification
        if ($transaction->punter_nin) {
            // Find by NIN first (most reliable)
            $punterTransactions = Transaction::with(['taxpayer', 'operator'])
                ->where('punter_nin', $transaction->punter_nin)
                ->where('operator_id', $user->operator->id)
                ->orderBy('transaction_date', 'desc')
                ->get();
        } elseif ($transaction->punter_bvn) {
            // Find by BVN if NIN not available
            $punterTransactions = Transaction::with(['taxpayer', 'operator'])
                ->where('punter_bvn', $transaction->punter_bvn)
                ->where('operator_id', $user->operator->id)
                ->orderBy('transaction_date', 'desc')
                ->get();
        } elseif ($transaction->punter_email) {
            // Find by email if neither NIN nor BVN available
            $punterTransactions = Transaction::with(['taxpayer', 'operator'])
                ->where('punter_email', $transaction->punter_email)
                ->where('operator_id', $user->operator->id)
                ->orderBy('transaction_date', 'desc')
                ->get();
        } elseif ($transaction->taxpayer_id) {
            // Find by taxpayer relationship
            $punterTransactions = Transaction::with(['taxpayer', 'operator'])
                ->where('taxpayer_id', $transaction->taxpayer_id)
                ->where('operator_id', $user->operator->id)
                ->orderBy('transaction_date', 'desc')
                ->get();
        }

        // Calculate summary statistics
        if ($punterTransactions->isNotEmpty()) {
            $punterSummary = [
                'total_transactions' => $punterTransactions->count(),
                'total_bet_amount' => $punterTransactions->sum('bet_amount'),
                'total_winning_amount' => $punterTransactions->sum('winning_amount'),
                'total_tax_amount' => $punterTransactions->sum('tax_amount')
            ];
        }

        return Inertia::render('Operator/Transactions/Show', [
            'transaction' => $transaction,
            'punterTransactions' => $punterTransactions,
            'punterSummary' => $punterSummary,
        ]);
    }

    /**
     * Handle bulk upload of transactions via CSV file.
     */
    public function bulkUpload(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied. Only operators and operator staff can access this resource.'
            ], 403);
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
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
                    'tax_id' => 'nullable|string|max:255',
                    'punter_email' => 'nullable|email|max:255',
                    'punter_telephone' => 'nullable|string|max:20',
                    'punter_bvn' => 'nullable|string|max:11',
                    'punter_nin' => 'nullable|string|max:11',
                    'punter_gender' => 'nullable|in:male,female',
                    'punter_contact_address' => 'nullable|string|max:500',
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
                    // Calculate tax amount (5% of NET winnings: winning_amount - bet_amount)
                    $taxRate = 0.05;
                    $netWinnings = $data['winning_amount'] - $data['bet_amount'];
                    $taxAmount = max(0, $netWinnings * $taxRate); // Ensure tax amount is not negative
                    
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
                        // Try to find existing taxpayer by email, phone, BVN, or NIN
                        if (!empty($data['punter_email'])) {
                            $taxpayer = Taxpayer::where('email', $data['punter_email'])->first();
                        }
                        
                        if (!$taxpayer && !empty($data['punter_telephone'])) {
                            $taxpayer = Taxpayer::where('phone', $data['punter_telephone'])->first();
                        }
                        
                        if (!$taxpayer && !empty($data['punter_bvn'])) {
                            $taxpayer = Taxpayer::where('bvn', $data['punter_bvn'])->first();
                        }
                        
                        if (!$taxpayer && !empty($data['punter_nin'])) {
                            $taxpayer = Taxpayer::where('nin', $data['punter_nin'])->first();
                        }
                        
                        // Only create new taxpayer if none found and required fields are provided
                        if (!$taxpayer && !empty($data['punter_full_name'])) {
                            $punterName = $data['punter_full_name'];
                            $nameParts = explode(' ', (string) $punterName, 2);
                            $firstName = $nameParts[0] ?? 'Unknown';
                            $lastName = $nameParts[1] ?? '';
                            
                            // Only create if we have at least email or phone (to avoid duplicates)
                            if (!empty($data['punter_email']) || !empty($data['punter_telephone'])) {
                                $taxpayer = Taxpayer::create([
                                    'tax_id' => $data['tax_id'] ?? null,
                                    'first_name' => $firstName,
                                    'last_name' => $lastName,
                                    'email' => $data['punter_email'] ?? null,
                                    'phone' => $data['punter_telephone'] ?? null,
                                    'bvn' => $data['punter_bvn'] ?? null,
                                    'nin' => $data['punter_nin'] ?? null,
                                    'status' => 'active',
                                    'registration_date' => now(),
                                ]);
                            }
                        }
                        
                        // Ensure association between operator and taxpayer (only if taxpayer exists)
                        if ($taxpayer && !$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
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
            
            // Always return JSON for AJAX requests (including fetch)
            return response()->json($result, $failedCount > 0 ? 422 : 200);
        } catch (\Exception $e) {
            \Log::error('CSV upload error: ' . $e->getMessage());
            
            $errorResult = [
                'success' => false,
                'message' => 'An error occurred while processing the CSV file: ' . $e->getMessage()
            ];
            
            // Always return JSON for AJAX requests (including fetch)
            return response()->json($errorResult, 500);
        }
    }

    /**
     * Validate winner's taxpayer ID using e-tax API.
     */
    public function validateTaxpayer(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            return response()->json(['error' => 'Access denied. Only operators and operator staff can access this resource.'], 403);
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

    /**
     * Register PayerID using NIN for selected transactions
     */
    public function registerPayerId(Request $request)
    {
        Log::info('PayerID Registration: Request received', [
            'request_data' => $request->all(),
            'user_id' => Auth::id()
        ]);

        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            Log::error('PayerID Registration: Access denied - user is not operator or operator staff', [
                'user_id' => Auth::id()
            ]);
            return response()->json(['error' => 'Access denied. Only operators and operator staff can access this resource.'], 403);
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        Log::info('PayerID Registration: Operator verified', [
            'operator_id' => $operator->id,
            'operator_name' => $operator->name
        ]);
        
        // Handle both transaction_ids and taxpayer_ids
        if ($request->has('transaction_ids')) {
            $validator = Validator::make($request->all(), [
                'transaction_ids' => 'required|array|min:1',
                'transaction_ids.*' => 'integer|exists:transactions,id'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'error' => 'Invalid transaction IDs provided',
                    'details' => $validator->errors()
                ], 422);
            }

            return $this->handleTransactionIds($request->transaction_ids, $operator);
        } elseif ($request->has('taxpayer_ids')) {
            $validator = Validator::make($request->all(), [
                'taxpayer_ids' => 'required|array|min:1',
                'taxpayer_ids.*' => 'integer|exists:taxpayers,id'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'error' => 'Invalid taxpayer IDs provided',
                    'details' => $validator->errors()
                ], 422);
            }

            return $this->handleTaxpayerIds($request->taxpayer_ids, $operator);
        } else {
            return response()->json([
                'success' => false,
                'error' => 'Either transaction_ids or taxpayer_ids must be provided'
            ], 422);
        }
    }

    private function handleTransactionIds($transactionIds, $operator)
    {
        
        // Get transactions with their taxpayers
        $transactions = Transaction::with('taxpayer')
            ->where('operator_id', $operator->id)
            ->whereIn('id', $transactionIds)
            ->get();

        if ($transactions->isEmpty()) {
            return response()->json([
                'success' => false,
                'error' => 'No valid transactions found'
            ], 404);
        }

        $jobsDispatched = 0;
        $errors = [];
        $skipped = [];
        $taxpayerIds = [];

        foreach ($transactions as $transaction) {
            // Check if transaction has a taxpayer
            if (!$transaction->taxpayer) {
                $errors[] = "Transaction {$transaction->transaction_reference} has no associated taxpayer";
                continue;
            }

            $taxpayer = $transaction->taxpayer;
            
            // Skip if taxpayer already has tax_id
            if ($taxpayer->tax_id) {
                $skipped[] = "Taxpayer {$taxpayer->first_name} {$taxpayer->last_name} already has PayerID: {$taxpayer->tax_id}";
                continue;
            }

            // Check if taxpayer has required NIN
            if (!$taxpayer->nin) {
                $errors[] = "Taxpayer {$taxpayer->first_name} {$taxpayer->last_name} (Transaction: {$transaction->transaction_reference}) has no NIN";
                continue;
            }

            // Avoid duplicate jobs for the same taxpayer
            if (in_array($taxpayer->id, $taxpayerIds)) {
                continue;
            }

            // Dispatch PayerID registration job
            Log::info('PayerID Registration: Dispatching job', [
                'taxpayer_id' => $taxpayer->id,
                'taxpayer_name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
                'operator_id' => $operator->id
            ]);
            
            RegisterPayerIdJob::dispatch($taxpayer->id, $operator->id);
            $taxpayerIds[] = $taxpayer->id;
            $jobsDispatched++;
            
            Log::info('PayerID Registration: Job dispatched successfully', [
                'taxpayer_id' => $taxpayer->id,
                'jobs_dispatched_so_far' => $jobsDispatched
            ]);
        }

        // Prepare response
        $response = [
            'success' => true,
            'message' => "PayerID registration initiated for {$jobsDispatched} taxpayer(s)",
            'jobs_dispatched' => $jobsDispatched,
            'total_transactions' => count($transactionIds)
        ];

        if (!empty($skipped)) {
            $response['skipped'] = $skipped;
            $response['skipped_count'] = count($skipped);
        }

        if (!empty($errors)) {
            $response['errors'] = $errors;
            $response['error_count'] = count($errors);
        }

        Log::info('PayerID Registration: Jobs dispatched', [
            'operator_id' => $operator->id,
            'jobs_dispatched' => $jobsDispatched,
            'transaction_ids' => $transactionIds,
            'taxpayer_ids' => $taxpayerIds
        ]);

        return response()->json($response);
    }

    private function handleTaxpayerIds($taxpayerIds, $operator)
    {
        // Get taxpayers associated with this operator through transactions
        $taxpayers = Taxpayer::whereHas('transactions', function ($query) use ($operator) {
            $query->where('operator_id', $operator->id);
        })->whereIn('id', $taxpayerIds)->get();

        if ($taxpayers->isEmpty()) {
            return response()->json([
                'success' => false,
                'error' => 'No valid taxpayers found for this operator'
            ], 404);
        }

        $jobsDispatched = 0;
        $errors = [];
        $skipped = [];
        $processedTaxpayerIds = [];

        foreach ($taxpayers as $taxpayer) {
            // Skip if taxpayer already has tax_id
            if ($taxpayer->tax_id) {
                $skipped[] = "Taxpayer {$taxpayer->first_name} {$taxpayer->last_name} already has PayerID: {$taxpayer->tax_id}";
                continue;
            }

            // Check if taxpayer has required NIN
            if (!$taxpayer->nin) {
                $errors[] = "Taxpayer {$taxpayer->first_name} {$taxpayer->last_name} has no NIN";
                continue;
            }

            // Avoid duplicate jobs for the same taxpayer
            if (in_array($taxpayer->id, $processedTaxpayerIds)) {
                continue;
            }

            // Dispatch PayerID registration job
            Log::info('PayerID Registration: Dispatching job for taxpayer', [
                'taxpayer_id' => $taxpayer->id,
                'taxpayer_name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
                'operator_id' => $operator->id
            ]);
            
            RegisterPayerIdJob::dispatch($taxpayer->id, $operator->id);
            $processedTaxpayerIds[] = $taxpayer->id;
            $jobsDispatched++;
            
            Log::info('PayerID Registration: Job dispatched successfully for taxpayer', [
                'taxpayer_id' => $taxpayer->id,
                'jobs_dispatched_so_far' => $jobsDispatched
            ]);
        }

        // Prepare response
        $response = [
            'success' => true,
            'message' => "PayerID registration initiated for {$jobsDispatched} taxpayer(s)",
            'jobs_dispatched' => $jobsDispatched,
            'total_taxpayers' => count($taxpayerIds)
        ];

        if (!empty($skipped)) {
            $response['skipped'] = $skipped;
            $response['skipped_count'] = count($skipped);
        }

        if (!empty($errors)) {
            $response['errors'] = $errors;
            $response['error_count'] = count($errors);
        }

        Log::info('PayerID Registration: Jobs dispatched for taxpayers', [
            'operator_id' => $operator->id,
            'jobs_dispatched' => $jobsDispatched,
            'taxpayer_ids' => $taxpayerIds,
            'processed_taxpayer_ids' => $processedTaxpayerIds
        ]);

        return response()->json($response);
    }

    /**
     * Submit selected transactions to Withholding Tax API
     */
    public function submitWithholdingTax(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Validate request
        $validator = Validator::make($request->all(), [
            'transaction_ids' => 'required|array|min:1',
            'transaction_ids.*' => 'required|integer|exists:transactions,id'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => 'Invalid transaction IDs provided',
                'details' => $validator->errors()
            ], 400);
        }

        $transactionIds = $request->transaction_ids;

        // Verify transactions belong to the operator and are billed
        $transactions = Transaction::with('taxpayer')
            ->where('operator_id', $operator->id)
            ->whereIn('id', $transactionIds)
            ->where('status', 'billed')
            ->get();

        if ($transactions->count() !== count($transactionIds)) {
            return response()->json([
                'success' => false,
                'error' => 'Some transactions are not found, not owned by you, or not in billed status'
            ], 400);
        }

        try {
            // Use the WithholdingTaxService to submit batch transactions
            $whtService = new \App\Services\WithholdingTaxService();
            $results = $whtService->submitBatchTransactions($transactionIds, $operator);

            Log::info('WHT Batch Submission Results', [
                'operator_id' => $operator->id,
                'results' => $results
            ]);

            $message = "WHT submission initiated for {$results['submitted']} transaction(s).";
            if ($results['failed'] > 0) {
                $message .= " {$results['failed']} transaction(s) failed validation.";
            }

            return response()->json([
                'success' => true,
                'message' => $message,
                'results' => $results
            ]);

        } catch (\Exception $e) {
            Log::error('WHT Batch Submission Error', [
                'operator_id' => $operator->id,
                'transaction_ids' => $transactionIds,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Failed to initiate WHT submission: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export taxpayer transactions to CSV
     */
    public function exportTaxpayerTransactions(Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Get all transactions for this taxpayer from this operator
        $transactions = Transaction::with(['taxpayer', 'operator'])
            ->where('taxpayer_id', $taxpayer->id)
            ->where('operator_id', $operator->id)
            ->orderBy('transaction_date', 'desc')
            ->get();

        // Calculate statistics
        $stats = [
            'total_transactions' => $transactions->count(),
            'total_winnings' => $transactions->sum('winning_amount'),
            'total_bet' => $transactions->sum('bet_amount'),
            'total_tax' => $transactions->sum('tax_amount'),
        ];

        // Prepare CSV headers
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="taxpayer_' . $taxpayer->id . '_transactions_' . date('Y-m-d_H-i-s') . '.csv"',
        ];

        // Create CSV content
        $callback = function() use ($taxpayer, $transactions, $stats, $operator) {
            $file = fopen('php://output', 'w');

            // Add taxpayer information header
            fputcsv($file, ['Taxpayer Transaction Report']);
            fputcsv($file, ['Generated on:', date('Y-m-d H:i:s')]);
            fputcsv($file, ['Operator:', $operator->CoyRemitterName]);
            fputcsv($file, []);

            // Add taxpayer details
            fputcsv($file, ['TAXPAYER INFORMATION']);
            fputcsv($file, ['Full Name:', $taxpayer->first_name . ' ' . $taxpayer->middle_name . ' ' . $taxpayer->last_name]);
            fputcsv($file, ['Tax ID:', $taxpayer->tax_id ?: 'Not Assigned']);
            fputcsv($file, ['Email:', $taxpayer->email ?: 'N/A']);
            fputcsv($file, ['Phone:', $taxpayer->phone ?: 'N/A']);
            fputcsv($file, ['Address:', $taxpayer->address ?: 'N/A']);
            fputcsv($file, ['Registration Date:', $taxpayer->registration_date ? date('Y-m-d', strtotime($taxpayer->registration_date)) : 'N/A']);
            fputcsv($file, []);

            // Add statistics
            fputcsv($file, ['TRANSACTION STATISTICS']);
            fputcsv($file, ['Total Transactions:', $stats['total_transactions']]);
            fputcsv($file, ['Total Winnings:', 'NGN ' . number_format($stats['total_winnings'], 2)]);
            fputcsv($file, ['Total Bets:', 'NGN ' . number_format($stats['total_bet'], 2)]);
            fputcsv($file, ['Total Tax:', 'NGN ' . number_format($stats['total_tax'], 2)]);
            fputcsv($file, []);

            // Add transaction headers
            fputcsv($file, ['TRANSACTION DETAILS']);
            fputcsv($file, [
                'Transaction Reference',
                'Date',
                'Bet Amount (NGN)',
                'Winning Amount (NGN)',
                'Tax Amount (NGN)',
                'Game Type',
                'Status',
                'Punter Full Name',
                'Punter Email',
                'Punter Phone',
                'Punter BVN',
                'Punter NIN',
                'Punter Gender',
                'Punter Address'
            ]);

            // Add transaction data
            foreach ($transactions as $transaction) {
                fputcsv($file, [
                    $transaction->transaction_reference,
                    $transaction->transaction_date ? date('Y-m-d', strtotime($transaction->transaction_date)) : '',
                    number_format($transaction->bet_amount, 2),
                    number_format($transaction->winning_amount, 2),
                    number_format($transaction->tax_amount, 2),
                    $transaction->game_type ?: 'N/A',
                    $transaction->status,
                    $transaction->punter_full_name ?: 'N/A',
                    $transaction->punter_email ?: 'N/A',
                    $transaction->punter_telephone ?: 'N/A',
                    $transaction->punter_bvn ?: 'N/A',
                    $transaction->punter_nin ?: 'N/A',
                    $transaction->punter_gender ?: 'N/A',
                    $transaction->punter_contact_address ?: 'N/A'
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
