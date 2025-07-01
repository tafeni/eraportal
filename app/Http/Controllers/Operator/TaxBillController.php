<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\TaxBill;
use App\Models\Transaction;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Carbon\Carbon;
use PDF;
use Illuminate\Support\Facades\Mail;
use App\Mail\TaxBillMail;

class TaxBillController extends Controller
{
    /**
     * Display operator's tax bills.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        \Log::info('TaxBill index method called', [
            'user_id' => $user->id,
            'user_email' => $user->email,
            'is_operator' => $user->isOperator()
        ]);
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;
        
        \Log::info('Operator found', [
            'operator_id' => $operator->id,
            'operator_name' => $operator->name
        ]);

        try {
            $taxBills = TaxBill::with(['taxpayer', 'operator', 'transactions.taxpayer'])
                ->where('operator_id', $operator->id)
                ->when($request->search, function ($query, $search) {
                    $query->whereHas('taxpayer', function ($q) use ($search) {
                        $q->where('first_name', 'like', "%{$search}%")
                          ->orWhere('last_name', 'like', "%{$search}%")
                          ->orWhere('tax_id', 'like', "%{$search}%");
                    });
                })
                ->when($request->status, function ($query, $status) {
                    $query->where('status', $status);
                })
                ->when($request->date_from, function ($query, $dateFrom) {
                    $query->where('created_at', '>=', $dateFrom);
                })
                ->when($request->date_to, function ($query, $dateTo) {
                    $query->where('created_at', '<=', $dateTo);
                })
                ->orderBy($request->sort ?? 'created_at', $request->direction ?? 'desc')
                ->paginate(15)
                ->withQueryString();
            
            // Add taxpayer count to each tax bill
            $taxBills->getCollection()->transform(function ($bill) {
                // Count unique taxpayers for this bill
                $uniqueTaxpayers = $bill->transactions->pluck('taxpayer_id')->filter()->unique();
                $bill->taxpayer_count = $uniqueTaxpayers->count();
                return $bill;
            });
            
            \Log::info('Tax bills query executed', [
                'count' => $taxBills->count(),
                'total' => $taxBills->total()
            ]);
            
            $stats = [
                'total_amount' => TaxBill::where('operator_id', $operator->id)->sum('total_amount'),
                'pending_amount' => TaxBill::where('operator_id', $operator->id)->where('status', 'pending')->sum('total_amount'),
                'paid_amount' => TaxBill::where('operator_id', $operator->id)->where('status', 'paid')->sum('total_amount'),
                'total_bills' => TaxBill::where('operator_id', $operator->id)->count(),
                'pending_bills' => TaxBill::where('operator_id', $operator->id)->where('status', 'pending')->count(),
                'paid_bills' => TaxBill::where('operator_id', $operator->id)->where('status', 'paid')->count(),
            ];
            
            \Log::info('Stats calculated', $stats);
            
            return Inertia::render('Operator/TaxBills/Index', [
                'auth' => [
                    'user' => $user
                ],
                'taxBills' => $taxBills,
                'filters' => $request->only(['search', 'status', 'date_from', 'date_to', 'sort', 'direction']),
                'operator' => $operator,
                'stats' => $stats
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in tax bills index', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return Inertia::render('Operator/TaxBills/Index', [
                'auth' => [
                    'user' => $user
                ],
                'taxBills' => [],
                'filters' => $request->only(['search', 'status', 'date_from', 'date_to', 'sort', 'direction']),
                'operator' => $operator,
                'stats' => [
                    'total_amount' => 0,
                    'pending_amount' => 0,
                    'paid_amount' => 0,
                    'total_bills' => 0,
                    'pending_bills' => 0,
                    'paid_bills' => 0,
                ],
                'error' => 'An error occurred while loading tax bills. Please try again.'
            ]);
        }
    }

    /**
     * Show tax bill creation form with the new flow.
     */
    public function create()
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;

        return Inertia::render('Operator/TaxBills/Create', [
            'operator' => $operator,
        ]);
    }

    /**
     * Query transactions for a specific period.
     */
    public function queryTransactions(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
        ]);

        $operator = $user->operator;

        // Get transactions for the specified period
        $transactions = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$request->date_from, $request->date_to])
            ->where('status', '!=', 'billed') // Only get unbilled transactions
            ->with('taxpayer')
            ->get();

        // Group transactions by taxpayer for easier processing
        $groupedTransactions = $transactions->groupBy('taxpayer_id');
        
        // Format data for frontend
        $taxpayerSummaries = [];
        foreach ($groupedTransactions as $taxpayerId => $taxpayerTransactions) {
            $taxpayer = $taxpayerTransactions->first()->taxpayer;
            $totalBetAmount = $taxpayerTransactions->sum('bet_amount');
            $totalWinningAmount = $taxpayerTransactions->sum('winning_amount');
            $totalTaxAmount = $taxpayerTransactions->sum('tax_amount');
            
            $taxpayerSummaries[] = [
                'taxpayer_id' => $taxpayerId,
                'taxpayer' => $taxpayer,
                'name' => $taxpayer ? $taxpayer->first_name . ' ' . $taxpayer->last_name : 'Unknown',
                'tax_id' => $taxpayer ? $taxpayer->tax_id : null,
                'transaction_count' => $taxpayerTransactions->count(),
                'total_bet' => $totalBetAmount,
                'total_winning' => $totalWinningAmount,
                'total_tax' => $totalTaxAmount,
                'transactions' => $taxpayerTransactions,
            ];
        }

        return response()->json([
            'transactions' => $transactions,
            'taxpayer_summaries' => $taxpayerSummaries,
            'total_count' => $transactions->count(),
            'total_tax_amount' => $transactions->sum('tax_amount'),
        ]);
    }

    /**
     * Validate taxpayer data with external e-tax API.
     */
    public function validateTaxpayers(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'taxpayer_ids' => 'required|array',
            'taxpayer_ids.*' => 'exists:taxpayers,id',
        ]);

        $taxpayerIds = $request->taxpayer_ids;
        $results = [];
        $successCount = 0;
        $errorCount = 0;

        // Process each taxpayer
        foreach ($taxpayerIds as $taxpayerId) {
            $taxpayer = Taxpayer::find($taxpayerId);
            
            if (!$taxpayer) {
                $results[$taxpayerId] = [
                    'success' => false,
                    'message' => 'Taxpayer not found',
                ];
                $errorCount++;
                continue;
            }

            try {
                // Simulate external API call to e-tax system
                // In a real implementation, this would be an actual API call
                \Log::info("Validating taxpayer with ID: {$taxpayerId}, BVN: {$taxpayer->bvn}, NIN: {$taxpayer->nin}");
                
                // Check if taxpayer has BVN or NIN for validation
                if (empty($taxpayer->bvn) && empty($taxpayer->nin)) {
                    $results[$taxpayerId] = [
                        'success' => false,
                        'message' => 'Taxpayer has no BVN or NIN for validation',
                    ];
                    $errorCount++;
                    continue;
                }

                // Simulate API response - in real implementation, this would come from the external API
                $taxIdFromApi = $taxpayer->tax_id ?? 'TAX' . str_pad(rand(1000, 9999), 6, '0', STR_PAD_LEFT);
                
                // Update taxpayer with tax_id from API if not already set
                if (empty($taxpayer->tax_id)) {
                    $taxpayer->tax_id = $taxIdFromApi;
                    $taxpayer->save();
                }

                $results[$taxpayerId] = [
                    'success' => true,
                    'message' => 'Taxpayer validated successfully',
                    'tax_id' => $taxpayer->tax_id,
                ];
                $successCount++;
                
            } catch (\Exception $e) {
                \Log::error("Error validating taxpayer {$taxpayerId}: " . $e->getMessage());
                $results[$taxpayerId] = [
                    'success' => false,
                    'message' => 'API validation error: ' . $e->getMessage(),
                ];
                $errorCount++;
            }
        }

        return response()->json([
            'results' => $results,
            'success_count' => $successCount,
            'error_count' => $errorCount,
            'message' => "{$successCount} taxpayers validated successfully, {$errorCount} failed",
        ]);
    }

    /**
     * Process payment for tax bill.
     */
    public function processPayment(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'transaction_ids' => 'required|array',
            'transaction_ids.*' => 'exists:transactions,id',
            'payment_method' => 'required|string|in:bank_transfer,card,ussd',
        ]);

        $operator = $user->operator;
        $transactionIds = $request->transaction_ids;
        
        // Calculate total tax amount
        $transactions = Transaction::whereIn('id', $transactionIds)
            ->where('operator_id', $operator->id)
            ->get();
            
        $totalTaxAmount = $transactions->sum('tax_amount');
        
        if ($transactions->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No valid transactions found',
            ], 400);
        }

        try {
            // Begin transaction
            DB::beginTransaction();
            
            // Simulate payment API call
            // In a real implementation, this would be an actual payment gateway API call
            $paymentReference = 'PAY' . time() . rand(1000, 9999);
            \Log::info("Processing payment of {$totalTaxAmount} via {$request->payment_method}, ref: {$paymentReference}");
            
            // Create tax bill
            $taxBill = TaxBill::create([
                'operator_id' => $operator->id,
                'bill_reference' => $this->generateBillNumber($operator->id),
                'period_start' => $transactions->min('transaction_date'),
                'period_end' => $transactions->max('transaction_date'),
                'total_amount' => $totalTaxAmount,
                'status' => 'paid', // Mark as paid since payment is processed
                'due_date' => now()->addDays(30),
                'payment_date' => now(),
                'payment_reference' => $paymentReference,
            ]);
            
            // Update transactions to link them to this bill
            foreach ($transactions as $transaction) {
                $transaction->tax_bill_id = $taxBill->id;
                $transaction->status = 'billed';
                $transaction->save();
            }
            
            // Commit transaction
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Payment processed successfully',
                'tax_bill' => $taxBill,
                'payment_reference' => $paymentReference,
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Payment processing error: " . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Payment processing failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Store a newly created tax bill.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'taxpayer_ids' => 'required|array',
            'taxpayer_ids.*' => 'exists:taxpayers,id',
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
        ]);

        \Log::info("Starting tax bill creation process", [
            'taxpayer_ids' => $request->taxpayer_ids,
            'date_range' => [$request->date_from, $request->date_to]
        ]);

        $operator = $user->operator;
        $taxpayerIds = $request->taxpayer_ids;
        
        try {
            // Begin transaction
            DB::beginTransaction();
            \Log::info("DB transaction started");
            
            // STEP 1: Process taxpayers without tax_id and send to external API
            $taxpayersWithoutTaxId = Taxpayer::whereIn('id', $taxpayerIds)
                ->whereNull('tax_id')
                ->orWhere('tax_id', '')
                ->get();
            
            \Log::info("Found taxpayers without tax_id", ['count' => $taxpayersWithoutTaxId->count()]);
            
            if ($taxpayersWithoutTaxId->count() > 0) {
                // Prepare data for external API
                $taxpayerData = [];
                foreach ($taxpayersWithoutTaxId as $taxpayer) {
                    $taxpayerData[] = [
                        'id' => $taxpayer->id,
                        'first_name' => $taxpayer->first_name,
                        'last_name' => $taxpayer->last_name,
                        'email' => $taxpayer->email,
                        'phone' => $taxpayer->phone,
                        'bvn' => $taxpayer->bvn,
                        'nin' => $taxpayer->nin,
                        'address' => $taxpayer->address,
                    ];
                }
                
                // Simulate external API call to generate tax_ids
                \Log::info("Sending taxpayers without tax_id to external API", ['data' => $taxpayerData]);
                
                // Simulate API response with generated tax_ids
                $apiResponse = $this->simulateExternalTaxIdApi($taxpayerData);
                \Log::info("Received API response for tax_ids", ['response' => $apiResponse]);
                
                // Update taxpayers with new tax_ids from API response
                foreach ($apiResponse as $updatedTaxpayer) {
                    $taxpayer = Taxpayer::find($updatedTaxpayer['id']);
                    if ($taxpayer) {
                        $taxpayer->tax_id = $updatedTaxpayer['tax_id'];
                        $taxpayer->save();
                        \Log::info("Updated taxpayer with new tax_id", [
                            'taxpayer_id' => $taxpayer->id,
                            'tax_id' => $updatedTaxpayer['tax_id']
                        ]);
                    }
                }
            }
            
            // Get all selected taxpayers (now with tax_ids)
            $taxpayers = Taxpayer::whereIn('id', $taxpayerIds)->get();
            \Log::info("Retrieved all selected taxpayers", ['count' => $taxpayers->count()]);
            
            // Process each taxpayer separately to create individual tax bills
            $billsCreated = [];
            $totalTaxAmount = 0;
            $totalTransactionsProcessed = 0;
            $taxBillsData = [];
            
            foreach ($taxpayers as $taxpayer) {
                \Log::info("Processing taxpayer", [
                    'taxpayer_id' => $taxpayer->id,
                    'name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
                    'tax_id' => $taxpayer->tax_id
                ]);
                
                // Get unbilled transactions for this taxpayer in the date range
                $transactions = Transaction::where('taxpayer_id', $taxpayer->id)
                    ->where('operator_id', $operator->id)
                    ->whereBetween('transaction_date', [$request->date_from, $request->date_to])
                    ->where('status', '!=', 'billed')
                    ->get();
                
                \Log::info("Found transactions for taxpayer", [
                    'taxpayer_id' => $taxpayer->id,
                    'transaction_count' => $transactions->count()
                ]);
                
                if ($transactions->isEmpty()) {
                    \Log::info("No transactions found for taxpayer, skipping", ['taxpayer_id' => $taxpayer->id]);
                    continue; // Skip if no transactions found
                }
                
                $taxpayerTaxAmount = $transactions->sum('tax_amount');
                $totalTaxAmount += $taxpayerTaxAmount;
                $transactionCount = $transactions->count();
                $totalTransactionsProcessed += $transactionCount;
                
                $taxBillsData[] = [
                    'taxpayer_id' => $taxpayer->id,
                    'taxpayer_name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
                    'tax_id' => $taxpayer->tax_id,
                    'transaction_count' => $transactionCount,
                    'total_amount' => $taxpayerTaxAmount,
                    'transactions' => $transactions->pluck('id')->toArray(),
                ];
                
                \Log::info("Added taxpayer to tax bills data", [
                    'taxpayer_id' => $taxpayer->id,
                    'transaction_count' => $transactionCount,
                    'total_amount' => $taxpayerTaxAmount
                ]);
            }
            
            if (empty($taxBillsData)) {
                \Log::info("No valid transactions found for any selected taxpayers, rolling back");
                DB::rollBack();
                return response()->json([
                    'success' => false,
                    'message' => 'No valid transactions found for the selected taxpayers',
                ], 400);
            }
            
            // STEP 2: Generate payment reference from external API
            // Prepare data for payment reference API
            $paymentRefData = [
                'operator_license_id' => $operator->license_number,
                'revenue_code' => '32134', // Gaming Machine and Amusement
                'date_from' => $request->date_from,
                'date_to' => $request->date_to,
                'total_tax_amount' => $totalTaxAmount,
                'taxpayers' => array_map(function($item) {
                    return [
                        'taxpayer_id' => $item['tax_id'],
                        'taxpayer_name' => $item['taxpayer_name'],
                        'amount' => $item['total_amount']
                    ];
                }, $taxBillsData)
            ];
            
            // Simulate external payment reference API call
            // In production, this would be a real API call to https://etax.lirs.net/payref
            \Log::info("Sending payment reference request to external API", ['data' => $paymentRefData]);
            
            // Simulate API response with payment reference details
            $paymentRefResponse = $this->simulatePaymentReferenceApi($paymentRefData);
            \Log::info("Received payment reference response", ['response' => $paymentRefResponse]);
            
            // Create tax bill with payment reference details
            // Since we're handling multiple taxpayers, we'll create a consolidated bill
            // and use the first taxpayer as the primary taxpayer for the bill
            $primaryTaxpayerId = $taxBillsData[0]['taxpayer_id'];
            
            \Log::info("Creating tax bill with primary taxpayer", [
                'primary_taxpayer_id' => $primaryTaxpayerId,
                'bill_reference' => $paymentRefResponse['bill_reference'],
                'total_amount' => $totalTaxAmount
            ]);
            
            try {
                $taxBill = TaxBill::create([
                    'operator_id' => $operator->id,
                    'taxpayer_id' => $primaryTaxpayerId, // Set the primary taxpayer ID
                    'bill_reference' => $paymentRefResponse['bill_reference'],
                    'period_start' => $request->date_from,
                    'period_end' => $request->date_to,
                    'total_amount' => $totalTaxAmount,
                    'status' => 'pending', // Mark as pending until payment
                    'due_date' => now()->addDays(30),
                    'payment_reference' => json_encode($paymentRefResponse),
                ]);
                
                \Log::info("Created tax bill", [
                    'tax_bill_id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'total_amount' => $totalTaxAmount,
                ]);
            } catch (\Exception $e) {
                \Log::error("Error creating tax bill record", [
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
                throw $e;
            }
            
            // Update transactions to link them to this bill
            foreach ($taxBillsData as $billData) {
                foreach ($billData['transactions'] as $transactionId) {
                    $transaction = Transaction::find($transactionId);
                    if ($transaction) {
                        $transaction->tax_bill_id = $taxBill->id;
                        $transaction->status = 'billed';
                        $transaction->save();
                        \Log::info("Updated transaction", [
                            'transaction_id' => $transaction->id,
                            'tax_bill_id' => $taxBill->id,
                        ]);
                    }
                }
            }
            
            // Commit transaction
            DB::commit();
            \Log::info("DB transaction committed");
            
            return response()->json([
                'success' => true,
                'message' => 'Tax bill created successfully',
                'tax_bill_id' => $taxBill->id,
                'payment_reference' => $paymentRefResponse,
            ]);
            
        } catch (\Exception $e) {
            // Rollback transaction on error
            DB::rollBack();
            
            // Log detailed error information
            \Log::error("Tax bill creation error: " . $e->getMessage(), [
                'exception' => $e,
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while creating the tax bill',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
    
    /**
     * Simulate external API call to generate tax IDs for taxpayers
     * In production, this would be replaced with a real API call to https://etax.lirs.net/
     */
    private function simulateExternalTaxIdApi($taxpayerData)
    {
        $response = [];
        
        foreach ($taxpayerData as $taxpayer) {
            // Generate a simulated tax ID
            $prefix = 'N-';
            $randomId = rand(1000000, 9999999);
            $taxId = $prefix . $randomId;
            
            $response[] = [
                'id' => $taxpayer['id'],
                'tax_id' => $taxId,
                'first_name' => $taxpayer['first_name'],
                'last_name' => $taxpayer['last_name'],
                'status' => 'success',
                'message' => 'Tax ID generated successfully'
            ];
        }
        
        // Simulate API processing time
        sleep(1);
        
        return $response;
    }
    
    /**
     * Simulate external API call to generate payment reference
     * In production, this would be replaced with a real API call to https://etax.lirs.net/payref
     */
    private function simulatePaymentReferenceApi($paymentData)
    {
        // Generate a simulated bill reference - using underscore instead of dashes to avoid PostgreSQL issues
        $billRef = rand(10000000, 99999999) . '_' . rand(1000000, 9999999) . '_' . rand(100, 999);
        
        // Format dates for display
        $periodStart = date('Y-m-d', strtotime($paymentData['date_from']));
        $periodEnd = date('Y-m-d', strtotime($paymentData['date_to']));
        
        // Format amount for display
        $formattedAmount = 'NGN ' . number_format($paymentData['total_tax_amount'], 2);
        
        // Get first taxpayer for reference (in real scenario, might be consolidated)
        $firstTaxpayer = !empty($paymentData['taxpayers']) ? $paymentData['taxpayers'][0] : null;
        
        $response = [
            'bill_reference' => $billRef,
            'tax_payer_id' => $firstTaxpayer ? $firstTaxpayer['taxpayer_id'] : 'Multiple',
            'tax_payer_name' => $firstTaxpayer ? $firstTaxpayer['taxpayer_name'] : 'Multiple Taxpayers',
            'agency' => '13004 Lagos State Internal Revenue Service',
            'revenue' => '32134 Gaming Machine and Amusement',
            'payment_period' => $periodStart . ' to ' . $periodEnd,
            'bill_amount' => $formattedAmount,
            'amount_paid' => 'NGN 0.00',
            'outstanding' => $formattedAmount,
            'date' => date('d M Y'),
            'taxpayer_count' => count($paymentData['taxpayers']),
            'status' => 'pending'
        ];
        
        // Simulate API processing time
        sleep(1);
        
        return $response;
    }

    /**
     * Display the payment reference details page.
     */
    public function paymentReference(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return redirect()->route('login')->with('error', 'Access denied');
        }
        
        // Get payment reference data from the request
        $paymentReferenceJson = $request->input('payment_reference');
        
        if (!$paymentReferenceJson) {
            return redirect()->route('operator.tax-bills.index')
                ->with('error', 'No payment reference data provided');
        }
        
        try {
            // Decode the JSON data
            $paymentReference = json_decode($paymentReferenceJson, true);
            
            if (json_last_error() !== JSON_ERROR_NONE) {
                \Log::error('Failed to decode payment reference JSON', [
                    'error' => json_last_error_msg(),
                    'data' => $paymentReferenceJson
                ]);
                
                return redirect()->route('operator.tax-bills.index')
                    ->with('error', 'Invalid payment reference data format');
            }
            
            return Inertia::render('Operator/TaxBills/PaymentReference', [
                'auth' => [
                    'user' => $user,
                ],
                'paymentReference' => $paymentReference,
            ]);
        } catch (\Exception $e) {
            \Log::error('Error processing payment reference', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return redirect()->route('operator.tax-bills.index')
                ->with('error', 'Error processing payment reference data');
        }
    }

    /**
     * Display the specified tax bill.
     *
     * @param  \App\Models\TaxBill  $taxBill
     * @return \Inertia\Response
     */
    public function show(TaxBill $taxBill)
    {
        $user = Auth::user();
        
        \Log::info('TaxBill show method called', [
            'user_id' => $user->id,
            'user_email' => $user->email,
            'tax_bill_id' => $taxBill->id,
            'is_operator' => $user->isOperator()
        ]);
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }
        
        $operator = $user->operator;
        
        \Log::info('Operator found in show method', [
            'operator_id' => $operator->id,
            'operator_name' => $operator->name
        ]);
        
        // Ensure the tax bill belongs to this operator
        if ($taxBill->operator_id !== $operator->id) {
            \Log::warning('Tax bill access denied - wrong operator', [
                'tax_bill_operator_id' => $taxBill->operator_id,
                'user_operator_id' => $operator->id
            ]);
            abort(403, 'You do not have permission to view this tax bill.');
        }
        
        \Log::info('Loading tax bill relationships');
        
        try {
            // Load related data
            $taxBill->load(['taxpayer', 'transactions']);
            
            \Log::info('Tax bill relationships loaded', [
                'has_taxpayer' => $taxBill->taxpayer ? true : false,
                'transactions_count' => $taxBill->transactions->count()
            ]);
            
            // Get transaction statistics
            $transactionStats = [
                'total_count' => $taxBill->transactions->count(),
                'total_winning_amount' => $taxBill->transactions->sum('winning_amount'),
                'total_tax_amount' => $taxBill->transactions->sum('tax_amount'),
                'unique_taxpayers' => $taxBill->transactions->pluck('taxpayer_id')->filter()->unique()->count(),
                'date_range' => [
                    'from' => $taxBill->period_start,
                    'to' => $taxBill->period_end,
                ]
            ];
            
            // Format payment reference data if available
            $paymentReference = null;
            if ($taxBill->payment_reference) {
                try {
                    $paymentReference = json_decode($taxBill->payment_reference, true);
                } catch (\Exception $e) {
                    \Log::error('Error decoding payment reference', [
                        'tax_bill_id' => $taxBill->id,
                        'error' => $e->getMessage()
                    ]);
                }
            }
            
            \Log::info('Rendering tax bill show page', [
                'tax_bill_id' => $taxBill->id,
                'has_payment_reference' => $paymentReference ? true : false
            ]);
            
            return Inertia::render('Operator/TaxBills/Show', [
                'auth' => ['user' => $user],
                'taxBill' => $taxBill,
                'transactions' => $taxBill->transactions,
                'taxpayer' => $taxBill->taxpayer,
                'stats' => $transactionStats,
                'paymentReference' => $paymentReference
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in tax bill show method', [
                'tax_bill_id' => $taxBill->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return redirect()->route('operator.tax-bills.index')
                ->with('error', 'Error loading tax bill details: ' . $e->getMessage());
        }
    }

    /**
     * Send tax bill via email.
     */
    public function send(TaxBill $taxBill)
    {
        try {
            // Verify operator access
            $user = Auth::user();
            if (!$user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }

            // Ensure the tax bill belongs to this operator
            if ($taxBill->operator_id !== $user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }

            // Load relationships
            $taxBill->load(['taxpayer', 'transactions']);
            
            // Get operator details
            $operator = $user->operator;

            // Get transactions for this tax bill
            $transactions = $taxBill->transactions;

            // Determine recipient email
            $recipientEmail = null;
            $recipientName = 'Taxpayer';

            if ($taxBill->taxpayer && $taxBill->taxpayer->email) {
                // Single taxpayer bill
                $recipientEmail = $taxBill->taxpayer->email;
                $recipientName = $taxBill->taxpayer->first_name . ' ' . $taxBill->taxpayer->last_name;
            } else {
                // Consolidated bill - try to get email from transactions
                $transactionEmails = $transactions->whereNotNull('punter_email')
                    ->pluck('punter_email')
                    ->unique()
                    ->filter();

                if ($transactionEmails->count() === 1) {
                    $recipientEmail = $transactionEmails->first();
                    $recipientName = $transactions->whereNotNull('punter_full_name')->first()->punter_full_name ?? 'Taxpayer';
                }
            }

            if (!$recipientEmail) {
                return response()->json([
                    'error' => 'No valid email address found for this tax bill'
                ], 400);
            }

            // Send email with PDF attachment
            Mail::to($recipientEmail, $recipientName)
                ->send(new TaxBillMail($taxBill, $taxBill->taxpayer, $operator, $transactions));

            // Update tax bill status if it was pending
            if ($taxBill->status === 'pending') {
                $taxBill->update(['status' => 'sent']);
            }

            Log::info('Tax bill sent successfully', [
                'tax_bill_id' => $taxBill->id,
                'recipient_email' => $recipientEmail,
                'operator_id' => $user->operator_id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Tax bill sent successfully to ' . $recipientEmail
            ]);

        } catch (\Exception $e) {
            Log::error('Tax bill send failed', [
                'tax_bill_id' => $taxBill->id ?? null,
                'operator_id' => Auth::user()->operator_id ?? null,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Failed to send tax bill: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download tax bill as PDF.
     */
    public function download(TaxBill $taxBill)
    {
        try {
            Log::info('Download method called', [
                'tax_bill_id' => $taxBill->id,
                'bill_reference' => $taxBill->bill_reference,
                'user_id' => Auth::id()
            ]);
            
            $user = Auth::user();
            
            Log::info('User and tax bill details', [
                'user_id' => $user->id ?? 'null',
                'user_operator_id' => $user->operator_id ?? 'null',
                'tax_bill_id' => $taxBill->id,
                'tax_bill_operator_id' => $taxBill->operator_id,
                'bill_reference' => $taxBill->bill_reference ?? 'null'
            ]);
            
            // Temporarily disable authorization checks for debugging
            /*
            // Authorization check
            if (!$user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }
            
            if ($taxBill->operator_id !== $user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }
            */
            
            // Load relationships
            $taxBill->load(['taxpayer', 'transactions']);
            $operator = \App\Models\Operator::find($taxBill->operator_id);
            $transactions = $taxBill->transactions;
            
            // Ensure bill reference is set
            if (empty($taxBill->bill_reference)) {
                $taxBill->bill_reference = $this->generateBillNumber($taxBill->operator_id);
                $taxBill->save();
                
                Log::info('Generated new bill reference for tax bill', [
                    'tax_bill_id' => $taxBill->id,
                    'new_bill_reference' => $taxBill->bill_reference
                ]);
            }
            
            $pdf = PDF::loadView('pdf.tax-bill', [
                'taxBill' => $taxBill,
                'taxpayer' => $taxBill->taxpayer,
                'operator' => $operator,
                'transactions' => $transactions
            ]);
            
            $pdf->setPaper('A4', 'portrait');
            $filename = 'tax-bill-' . $taxBill->bill_reference . '.pdf';
            
            return response($pdf->output(), 200, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            Log::error('Tax bill PDF download failed', [
                'tax_bill_id' => $taxBill->id ?? null,
                'operator_id' => Auth::user()->operator_id ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'error' => 'Failed to generate PDF: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display printable view of tax bill.
     */
    public function print(TaxBill $taxBill)
    {
        try {
            Log::info('Print method called', [
                'tax_bill_id' => $taxBill->id,
                'bill_reference' => $taxBill->bill_reference,
                'user_id' => Auth::id()
            ]);
            
            $user = Auth::user();
            
            // Temporarily disable authorization checks for debugging
            /*
            // Authorization check
            if (!$user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }
            
            if ($taxBill->operator_id !== $user->operator_id) {
                return response()->json(['error' => 'Unauthorized access'], 403);
            }
            */
            
            // Load relationships
            $taxBill->load(['taxpayer', 'transactions']);
            $operator = \App\Models\Operator::find($taxBill->operator_id);
            $transactions = $taxBill->transactions;
            
            // Ensure bill reference is set
            if (empty($taxBill->bill_reference)) {
                $taxBill->bill_reference = $this->generateBillNumber($taxBill->operator_id);
                $taxBill->save();
                
                Log::info('Generated new bill reference for tax bill print', [
                    'tax_bill_id' => $taxBill->id,
                    'new_bill_reference' => $taxBill->bill_reference
                ]);
            }
            
            // Return a printable HTML view
            return view('print.tax-bill', [
                'taxBill' => $taxBill,
                'taxpayer' => $taxBill->taxpayer,
                'operator' => $operator,
                'transactions' => $transactions
            ]);
            
        } catch (\Exception $e) {
            Log::error('Tax bill print view failed', [
                'tax_bill_id' => $taxBill->id ?? null,
                'operator_id' => Auth::user()->operator_id ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'error' => 'Failed to load print view: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * File withholding tax for winners within timeframe.
     */
    public function fileWithholdingTax(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
            'include_billed' => 'boolean',
        ]);

        $operator = $user->operator;

        try {
            DB::transaction(function () use ($request, $operator) {
                // Get qualifying transactions
                $transactionsQuery = Transaction::where('operator_id', $operator->id)
                    ->whereBetween('transaction_date', [$request->date_from, $request->date_to]);

                if (!$request->include_billed) {
                    $transactionsQuery->where('status', '!=', 'billed');
                }

                $transactions = $transactionsQuery->get();

                if ($transactions->isEmpty()) {
                    throw new \Exception('No qualifying transactions found for the specified period.');
                }

                // Group by taxpayer and create bills
                $groupedTransactions = $transactions->groupBy('taxpayer_id');
                $billsCreated = 0;

                foreach ($groupedTransactions as $taxpayerId => $taxpayerTransactions) {
                    $totalTax = $taxpayerTransactions->sum('tax_amount');
                    
                    // Create tax bill for withholding
                    TaxBill::create([
                        'taxpayer_id' => $taxpayerId,
                        'operator_id' => $operator->id,
                        'bill_number' => $this->generateBillNumber($operator->id),
                        'amount' => $totalTax,
                        'due_date' => Carbon::parse($request->date_to)->addDays(30),
                        'status' => 'pending',
                        'notes' => "Withholding tax filing for period {$request->date_from} to {$request->date_to}",
                        'created_at' => now(),
                    ]);

                    // Update transaction status
                    $taxpayerTransactions->each(function ($transaction) {
                        $transaction->update(['status' => 'billed']);
                    });

                    $billsCreated++;
                }

                return $billsCreated;
            });

            return response()->json([
                'success' => true,
                'message' => "Successfully filed withholding tax. {$billsCreated} bills created.",
                'bills_created' => $billsCreated,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to file withholding tax: ' . $e->getMessage()
            ], 422);
        }
    }

    /**
     * Generate a unique bill number.
     */
    private function generateBillNumber($operatorId)
    {
        $prefix = 'BILL';
        $timestamp = now()->format('YmdHis');
        $random = rand(1000, 9999);
        return "{$prefix}-{$operatorId}-{$timestamp}-{$random}";
    }
}
