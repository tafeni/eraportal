<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\TaxBill;
use App\Models\Transaction;
use App\Models\Taxpayer;
use App\Models\Operator;
use App\Models\AgencyCode;
use App\Models\RevenueCode;
use App\Services\WebGuidService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

class TaxBillController extends Controller
{
    /**
     * Display operator's tax bills.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }
        
        $operator = $user->operator;

        $taxBills = TaxBill::with(['taxpayer', 'operator'])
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

        return Inertia::render('Operator/TaxBills/Index', [
            'taxBills' => $taxBills,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to', 'sort', 'direction']),
            'operator' => $operator,
            'stats' => [
                'total_amount' => TaxBill::where('operator_id', $operator->id)->sum('total_amount'),
                'pending_amount' => TaxBill::where('operator_id', $operator->id)->where('status', 'pending')->sum('total_amount'),
                'paid_amount' => TaxBill::where('operator_id', $operator->id)->where('status', 'paid')->sum('total_amount'),
                'total_bills' => TaxBill::where('operator_id', $operator->id)->count(),
            ]
        ]);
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
        
        // Get active agency and revenue codes for dropdowns
        $agencyCodes = \App\Models\AgencyCode::getActiveOptions();
        $revenueCodes = \App\Models\RevenueCode::getActiveOptions();

        return Inertia::render('Operator/TaxBills/Create', [
            'operator' => $operator,
            'agencyCodes' => $agencyCodes,
            'revenueCodes' => $revenueCodes,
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
     * Generate a unique bill number.
     */
    private function generateBillNumber($operatorId)
    {
        $prefix = 'BILL';
        $timestamp = now()->format('YmdHis');
        $random = rand(1000, 9999);
        return "{$prefix}-{$operatorId}-{$timestamp}-{$random}";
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
            'agency_code_id' => 'nullable|exists:agency_codes,id',
            'revenue_code_id' => 'nullable|exists:revenue_codes,id',
        ]);

        \Log::info("Starting tax bill creation process", [
            'taxpayer_ids' => $request->taxpayer_ids,
            'date_range' => [$request->date_from, $request->date_to],
            'agency_code_id' => $request->agency_code_id,
            'revenue_code_id' => $request->revenue_code_id,
        ]);

        $operator = $user->operator;
        $taxpayerIds = $request->taxpayer_ids;
        
        try {
            // Begin transaction
            DB::beginTransaction();
            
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
                'operator_rc_number' => $operator->rc_number,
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
                    'agency_code_id' => !empty($request->agency_code_id) ? (int)$request->agency_code_id : null,
                    'revenue_code_id' => !empty($request->revenue_code_id) ? (int)$request->revenue_code_id : null,
                ]);
                
                \Log::info("Created tax bill", [
                    'tax_bill_id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'total_amount' => $totalTaxAmount,
                ]);
                
                // Get the agency and revenue codes for the WebGuid API
                $agencyCode = null;
                $revenueCode = null;
                
                if ($request->agency_code_id) {
                    $agencyCodeModel = AgencyCode::find($request->agency_code_id);
                    if ($agencyCodeModel) {
                        $agencyCode = $agencyCodeModel->code;
                    }
                }
                
                if ($request->revenue_code_id) {
                    $revenueCodeModel = RevenueCode::find($request->revenue_code_id);
                    if ($revenueCodeModel) {
                        $revenueCode = $revenueCodeModel->code;
                    }
                }
                
                // If we have both agency and revenue codes, generate a WebGuid
                if ($agencyCode && $revenueCode) {
                    // Use the operator's RC Number as PID
                    $webGuidService = new WebGuidService();
                    $webGuidResponse = $webGuidService->generateWebGuid(
                        $operator->rc_number,
                        (string) $totalTaxAmount,
                        $agencyCode,
                        $revenueCode,
                        'GTProPortal-TaxBill-' . $taxBill->id,
                        now()->format('F Y')
                    );
                    
                    \Log::info("WebGuid API response", ['response' => $webGuidResponse]);
                    
                    // Update the tax bill with the WebGuid response
                    if ($webGuidResponse['success'] && isset($webGuidResponse['data']['WebGuid'])) {
                        $taxBill->web_guid = $webGuidResponse['data']['WebGuid'];
                        $taxBill->web_guid_response = $webGuidResponse['data'];
                        $taxBill->save();
                        
                        \Log::info("Updated tax bill with WebGuid", [
                            'tax_bill_id' => $taxBill->id,
                            'web_guid' => $taxBill->web_guid
                        ]);
                    } else {
                        \Log::error("Failed to generate WebGuid", [
                            'tax_bill_id' => $taxBill->id,
                            'response' => $webGuidResponse
                        ]);
                    }
                } else {
                    \Log::info("Skipping WebGuid generation: Missing agency or revenue code", [
                        'agency_code' => $agencyCode,
                        'revenue_code' => $revenueCode
                    ]);
                }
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
            
            // Return success response with tax bill details and WebGuid info
            return response()->json([
                'success' => true,
                'message' => 'Tax bill created successfully',
                'tax_bill' => [
                    'id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'total_amount' => $taxBill->total_amount,
                    'web_guid' => $taxBill->web_guid,
                    'web_guid_response' => $taxBill->web_guid_response,
                    'status' => $taxBill->status,
                ],
                'transactions_processed' => $totalTransactionsProcessed,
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
     * Show specific tax bill details.
     */
    public function show(TaxBill $taxBill)
    {
        $user = Auth::user();
        
        if (!$user->isOperator() || $taxBill->operator_id !== $user->operator->id) {
            abort(403, 'Access denied.');
        }

        $taxBill->load(['taxpayer', 'operator']);

        // Get related transactions for this bill
        $transactions = Transaction::where('taxpayer_id', $taxBill->taxpayer_id)
            ->where('operator_id', $taxBill->operator_id)
            ->where('status', 'billed')
            ->get();

        return Inertia::render('Operator/TaxBills/Show', [
            'taxBill' => $taxBill,
            'transactions' => $transactions,
            'operator' => $user->operator,
        ]);
    }

    /**
     * Download a PDF for the specified tax bill.
     */
    public function downloadTaxBill(TaxBill $taxBill)
    {
        $user = Auth::user();
        
        if (!$user->isOperator() || $taxBill->operator_id !== $user->operator->id) {
            abort(403, 'Access denied.');
        }

        $taxBill->load(['taxpayer', 'operator']);

        // Get related transactions for this bill
        $transactions = Transaction::where('tax_bill_id', $taxBill->id)
            ->with('taxpayer')
            ->orderBy('transaction_date', 'desc')
            ->get();

        // Generate PDF
        $pdf = Pdf::loadView('pdf.tax-bill', [
            'taxBill' => $taxBill,
            'taxpayer' => $taxBill->taxpayer,
            'operator' => $taxBill->operator,
            'transactions' => $transactions
        ]);

        $pdf->setPaper('A4', 'portrait');

        // Return the PDF for download
        return $pdf->download('tax-bill-' . $taxBill->bill_reference . '.pdf');
    }

    /**
     * Upload and import transaction records (CSV) for the current operator.
     * Returns a JSON summary suitable for the Create Tax Bill page flow.
     */
    public function uploadTransactions(Request $request)
    {
        $user = Auth::user();
        if (!$user->isOperator()) {
            return response()->json(['success' => false, 'message' => 'Access denied'], 403);
        }

        $request->validate([
            'csv_file' => 'required|file|mimes:csv,txt',
        ]);

        $operator = $user->operator;

        $errors = [];
        $successCount = 0;
        $errorCount = 0;

        try {
            $file = $request->file('csv_file');
            if ($file->getSize() == 0) {
                return response()->json(['success' => false, 'message' => 'The uploaded CSV file is empty.'], 422);
            }

            $handle = fopen($file->getPathname(), 'r');
            $header = fgetcsv($handle);
            if (!$header || count($header) <= 1) {
                return response()->json(['success' => false, 'message' => 'Invalid CSV header.'], 422);
            }

            // In operator flow, operator_license is optional; if present, it must match current operator
            $requiredColumns = [
                'tax_id',
                'transaction_reference',
                'bet_amount',
                'winning_amount',
                'transaction_date'
            ];
            $missingColumns = array_diff($requiredColumns, $header);
            if (!empty($missingColumns)) {
                return response()->json(['success' => false, 'message' => 'Missing required columns: ' . implode(', ', $missingColumns)], 422);
            }

            $columnMap = array_flip($header);
            $rowNumber = 1; // header

            DB::beginTransaction();
            while (($row = fgetcsv($handle)) !== false) {
                $rowNumber++;
                if (empty(array_filter($row))) {
                    continue;
                }

                // Optional: if rc_number column exists, verify it matches current operator
                if (isset($columnMap['rc_number'])) {
                    $csvLicense = $row[$columnMap['rc_number']] ?? null;
                    if ($csvLicense && ($operator->rc_number ?? null) !== $csvLicense) {
                        $errors[] = "Row {$rowNumber}: rc_number does not match current operator";
                        $errorCount++;
                        continue;
                    }
                }

                // Legacy support: if operator_license column exists, verify it matches current operator
                if (isset($columnMap['operator_license'])) {
                    $csvLicense = $row[$columnMap['operator_license']] ?? null;
                    if ($csvLicense && ($operator->rc_number ?? null) !== $csvLicense) {
                        $errors[] = "Row {$rowNumber}: operator_license does not match current operator";
                        $errorCount++;
                        continue;
                    }
                }

                $taxpayerTaxId = $row[$columnMap['tax_id']] ?? null;
                $transactionReference = $row[$columnMap['transaction_reference']] ?? null;
                $betAmount = $row[$columnMap['bet_amount']] ?? null;
                $winningAmount = $row[$columnMap['winning_amount']] ?? null;
                $transactionDate = $row[$columnMap['transaction_date']] ?? null;

                // Optional punter details
                $punterName = $row[$columnMap['punter_full_name']] ?? null;
                $punterBvn = $row[$columnMap['punter_bvn']] ?? null;
                $punterNin = $row[$columnMap['punter_nin']] ?? null;
                $punterEmail = $row[$columnMap['punter_email']] ?? null;
                $punterPhone = $row[$columnMap['punter_telephone']] ?? null;
                $punterGender = $row[$columnMap['punter_gender']] ?? null;
                $punterAddress = $row[$columnMap['punter_contact_address']] ?? null;

                // Validate required row fields
                $missingFields = [];
                if (empty($taxpayerTaxId)) $missingFields[] = 'tax_id';
                if (empty($transactionReference)) $missingFields[] = 'transaction_reference';
                if (empty($betAmount)) $missingFields[] = 'bet_amount';
                if (empty($winningAmount)) $missingFields[] = 'winning_amount';
                if (empty($transactionDate)) $missingFields[] = 'transaction_date';
                if (!empty($missingFields)) {
                    $errors[] = "Row {$rowNumber}: Missing required fields: " . implode(', ', $missingFields);
                    $errorCount++;
                    continue;
                }

                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $transactionDate)) {
                    $errors[] = "Row {$rowNumber}: Invalid date format. Expected YYYY-MM-DD, got {$transactionDate}";
                    $errorCount++;
                    continue;
                }

                if (!is_numeric($betAmount)) {
                    $errors[] = "Row {$rowNumber}: Bet amount must be numeric";
                    $errorCount++;
                    continue;
                }
                if (!is_numeric($winningAmount)) {
                    $errors[] = "Row {$rowNumber}: Winning amount must be numeric";
                    $errorCount++;
                    continue;
                }

                // Find or create taxpayer by tax_id
                try {
                    $nameParts = explode(' ', (string) $punterName, 2);
                    $firstName = $nameParts[0] ?? 'Unknown';
                    $lastName = $nameParts[1] ?? '';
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

                    // Ensure association between operator and taxpayer
                    if (!$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
                        $operator->taxpayers()->attach($taxpayer->id);
                    }
                } catch (\Exception $e) {
                    $errors[] = "Row {$rowNumber}: Error creating taxpayer: " . $e->getMessage();
                    $errorCount++;
                    continue;
                }

                // Create transaction for this operator and taxpayer
                try {
                    // Skip duplicates by transaction_reference for this operator
                    $exists = Transaction::where('operator_id', $operator->id)
                        ->where('transaction_reference', $transactionReference)
                        ->exists();
                    if ($exists) {
                        $errors[] = "Row {$rowNumber}: Duplicate transaction_reference: {$transactionReference}";
                        $errorCount++;
                        continue;
                    }

                    $taxAmount = $winningAmount * 0.05;
                    $transaction = new Transaction([
                        'transaction_reference' => $transactionReference,
                        'bet_amount' => $betAmount,
                        'winning_amount' => $winningAmount,
                        'tax_amount' => $taxAmount,
                        'transaction_date' => $transactionDate,
                        'status' => 'pending',
                        'punter_full_name' => $punterName,
                        'punter_bvn' => $punterBvn,
                        'punter_nin' => $punterNin,
                        'punter_email' => $punterEmail,
                        'punter_telephone' => $punterPhone,
                        'punter_gender' => $punterGender,
                        'punter_contact_address' => $punterAddress,
                    ]);
                    $transaction->operator()->associate($operator);
                    $transaction->taxpayer()->associate($taxpayer);
                    $transaction->save();
                    $successCount++;
                } catch (\Exception $e) {
                    $errors[] = "Row {$rowNumber}: Error creating transaction: " . $e->getMessage();
                    $errorCount++;
                    continue;
                }
            }

            fclose($handle);

            if ($successCount > 0) {
                DB::commit();
            } else {
                DB::rollBack();
            }

            return response()->json([
                'success' => $successCount > 0,
                'imported' => $successCount,
                'errors' => $errors,
                'error_count' => $errorCount,
                'message' => $successCount > 0
                    ? ("Imported {$successCount} transactions" . ($errorCount ? ", with {$errorCount} errors" : ''))
                    : 'Import failed. No transactions were imported.',
            ], $successCount > 0 ? 200 : 422);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Unexpected error during import: ' . $e->getMessage(),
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
     * Download a CSV sample/template for transaction import.
     */
    public function downloadSampleCsv(Request $request)
    {
        $user = Auth::user();
        if (!$user || !$user->isOperator()) {
            return response()->json(['success' => false, 'message' => 'Access denied'], 403);
        }

        $headers = [
            'Content-Type' => 'text/csv',
        ];

        $filename = 'transactions_template.csv';
        $columns = [
            'tax_id',
            'transaction_reference',
            'bet_amount',
            'winning_amount',
            'transaction_date',
            // Optional columns below
            'rc_number',
            'punter_full_name',
            'punter_bvn',
            'punter_nin',
            'punter_email',
            'punter_telephone',
            'punter_gender',
            'punter_contact_address',
        ];

        $sampleRows = [
            [
                'TAX001', 'REF-0001', '1000', '5000', date('Y-m-d'),
                $user->operator->rc_number ?? '', 'John Doe', '12345678901', '12345678901', 'john@example.com', '08031234567', 'male', '123 Example St, Lagos'
            ],
            [
                'TAX002', 'REF-0002', '2000', '0', date('Y-m-d'),
                $user->operator->rc_number ?? '', 'Jane Doe', '', '', 'jane@example.com', '08039876543', 'female', '456 Another Rd, Lagos'
            ],
        ];

        return response()->streamDownload(function () use ($columns, $sampleRows) {
            $handle = fopen('php://output', 'w');
            // Write header
            fputcsv($handle, $columns);
            // Write sample rows
            foreach ($sampleRows as $row) {
                fputcsv($handle, $row);
            }
            fclose($handle);
        }, $filename, $headers);
    }
}
