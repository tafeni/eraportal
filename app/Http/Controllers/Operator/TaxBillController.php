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
use Illuminate\Support\Facades\Validator;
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

        // Add taxpayer count for consolidated bills
        $taxBills->getCollection()->transform(function ($bill) {
            $bill->taxpayer_count = $bill->transactions->pluck('taxpayer_id')->filter()->unique()->count();
            return $bill;
        });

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
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
        ]);

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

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

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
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
            'transaction_ids' => 'required|array',
            'transaction_ids.*' => 'exists:transactions,id',
            'payment_method' => 'required|string|in:bank_transfer,card,ussd',
        ]);

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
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
            
            // Create tax bill - WebGuid will be generated after creation
            $primaryTaxpayerId = $taxBillsData[0]['taxpayer_id'];
            
            \Log::info("Creating tax bill with primary taxpayer", [
                'primary_taxpayer_id' => $primaryTaxpayerId,
                'total_amount' => $totalTaxAmount
            ]);
            
            try {
                // Generate a temporary bill reference that will be updated with WebGuid
                $tempBillRef = 'TEMP-' . time() . '-' . $primaryTaxpayerId;
                
                $taxBill = TaxBill::create([
                    'operator_id' => $operator->id,
                    'taxpayer_id' => $primaryTaxpayerId, // Set the primary taxpayer ID
                    'bill_reference' => $tempBillRef, // Temporary reference, will be updated with WebGuid
                    'period_start' => $request->date_from,
                    'period_end' => $request->date_to,
                    'total_amount' => $totalTaxAmount,
                    'status' => 'pending', // Mark as pending until payment
                    'due_date' => now()->addDays(30),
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
                
                // WebGuid generation is now REQUIRED - both agency and revenue codes must be provided
                if (!$agencyCode || !$revenueCode) {
                    \Log::error("WebGuid generation failed: Missing required codes", [
                        'agency_code' => $agencyCode,
                        'revenue_code' => $revenueCode,
                        'agency_code_id' => $request->agency_code_id,
                        'revenue_code_id' => $request->revenue_code_id
                    ]);
                    
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => 'Both Agency Code and Revenue Code are required for WebGuid generation',
                    ], 400);
                }
                
                // Generate WebGuid using the actual API
                \Log::info("Generating WebGuid with codes", [
                    'agency_code' => $agencyCode,
                    'revenue_code' => $revenueCode,
                    'operator_rc' => $operator->rc_number,
                    'amount' => $totalTaxAmount
                ]);
                
                $webGuidService = new WebGuidService();
                $webGuidResponse = $webGuidService->generateWebGuid(
                    $operator->rc_number,
                    (string) $totalTaxAmount,
                    $agencyCode,
                    $revenueCode,
                    'GTProPortal-TaxBill-' . $taxBill->id,
                    now()->format('F Y')
                );
                
                \Log::info("WebGuid API response received", ['response' => $webGuidResponse]);
                
                // Update the tax bill with the WebGuid response
                if ($webGuidResponse['success'] && isset($webGuidResponse['data']['WebGuid'])) {
                    $webGuid = $webGuidResponse['data']['WebGuid'];
                    
                    // Use WebGuid as the bill reference
                    $taxBill->web_guid = $webGuid;
                    $taxBill->bill_reference = $webGuid; // Use WebGuid as the primary bill reference
                    $taxBill->web_guid_response = $webGuidResponse['data'];
                    $taxBill->save();
                    
                    \Log::info("Successfully updated tax bill with WebGuid", [
                        'tax_bill_id' => $taxBill->id,
                        'web_guid' => $webGuid,
                        'bill_reference' => $webGuid
                    ]);
                } else {
                    \Log::error("WebGuid API call failed", [
                        'tax_bill_id' => $taxBill->id,
                        'response' => $webGuidResponse
                    ]);
                    
                    // Don't fail the entire process, but log the error
                    // The tax bill is still created, just without WebGuid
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
     * Display the payment reference details page.
     */
    public function paymentReference(Request $request)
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
            return redirect()->route('login')->with('error', 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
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
        
        // Verify the tax bill belongs to this operator
        if ($taxBill->operator_id !== $operator->id) {
            abort(403, 'Access denied.');
        }

        $taxBill->load(['taxpayer', 'operator']);

        // Get related transactions for this bill
        $transactions = Transaction::where('tax_bill_id', $taxBill->id)
            ->with('taxpayer')
            ->orderBy('transaction_date', 'desc')
            ->get();

        // Debug logging for troubleshooting
        \Log::info("Tax Bill Show Debug", [
            'tax_bill_id' => $taxBill->id,
            'transactions_found' => $transactions->count(),
            'tax_bill_taxpayer_id' => $taxBill->taxpayer_id,
            'tax_bill_operator_id' => $taxBill->operator_id,
            'tax_bill_period' => [$taxBill->period_start, $taxBill->period_end],
        ]);

        // If no transactions found, let's also check for potential unlinked transactions
        if ($transactions->isEmpty() && $taxBill->taxpayer_id) {
            $potentialTransactions = Transaction::where('taxpayer_id', $taxBill->taxpayer_id)
                ->where('operator_id', $taxBill->operator_id)
                ->whereBetween('transaction_date', [$taxBill->period_start, $taxBill->period_end])
                ->whereNull('tax_bill_id')
                ->get();
            
            \Log::info("Potential unlinked transactions found", [
                'count' => $potentialTransactions->count(),
                'transaction_ids' => $potentialTransactions->pluck('id')->toArray(),
            ]);
        }

        return Inertia::render('Operator/TaxBills/Show', [
            'taxBill' => $taxBill,
            'transactions' => $transactions,
            'operator' => $user->operator,
        ]);
    }

    /**
     * Repair unlinked transactions for a specific tax bill.
     * This method links transactions that should belong to a tax bill but weren't properly linked during creation.
     */
    public function repairTaxBillTransactions(TaxBill $taxBill)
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

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        // Verify the tax bill belongs to this operator
        if ($taxBill->operator_id !== $operator->id) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        try {
            DB::beginTransaction();

            // Find transactions that should belong to this tax bill but aren't linked
            $unlinkedTransactions = Transaction::where('taxpayer_id', $taxBill->taxpayer_id)
                ->where('operator_id', $taxBill->operator_id)
                ->whereBetween('transaction_date', [$taxBill->period_start, $taxBill->period_end])
                ->whereNull('tax_bill_id')
                ->get();

            $linkedCount = 0;
            $totalTaxAmount = 0;

            foreach ($unlinkedTransactions as $transaction) {
                $transaction->tax_bill_id = $taxBill->id;
                $transaction->status = 'billed';
                $transaction->save();
                
                $linkedCount++;
                $totalTaxAmount += $transaction->tax_amount;
                
                \Log::info("Repaired transaction link", [
                    'transaction_id' => $transaction->id,
                    'tax_bill_id' => $taxBill->id,
                    'tax_amount' => $transaction->tax_amount,
                ]);
            }

            // Update tax bill total amount if transactions were found
            if ($linkedCount > 0) {
                $taxBill->total_amount = Transaction::where('tax_bill_id', $taxBill->id)->sum('tax_amount');
                $taxBill->save();
                
                \Log::info("Updated tax bill total amount", [
                    'tax_bill_id' => $taxBill->id,
                    'new_total_amount' => $taxBill->total_amount,
                    'transactions_linked' => $linkedCount,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "Successfully linked {$linkedCount} transactions to tax bill",
                'transactions_linked' => $linkedCount,
                'total_tax_amount' => $totalTaxAmount,
                'updated_bill_total' => $taxBill->total_amount,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Error repairing tax bill transactions", [
                'tax_bill_id' => $taxBill->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error repairing tax bill: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Download a PDF for the specified tax bill.
     */
    public function downloadTaxBill(TaxBill $taxBill)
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
        
        // Verify the tax bill belongs to this operator
        if ($taxBill->operator_id !== $operator->id) {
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
            'csv_file' => 'required|file|mimes:csv,txt|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'File validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $file = $request->file('csv_file');
            $path = $file->getRealPath();
            $records = array_map('str_getcsv', file($path));
            
            // Get headers from first row
            $headers = array_map('strtolower', $records[0]);
            
            // Remove header row
            array_shift($records);
            
            $requiredColumns = [
                'tax_id',
                'transaction_reference',
                'bet_amount',
                'winning_amount',
                'transaction_date'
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
                    'tax_id' => 'required|string|max:255',
                    'transaction_reference' => 'required|string|max:255',
                    'transaction_date' => 'required|date_format:Y-m-d',
                    'winning_amount' => 'required|numeric|min:0',
                    'bet_amount' => 'required|numeric|min:0',
                ]);
                
                if ($recordValidator->fails()) {
                    $failedRecords[] = [
                        'row' => $rowNumber,
                        'data' => $data,
                        'errors' => $recordValidator->errors()->toArray()
                    ];
                    continue;
                }

                // Optional: if rc_number column exists, verify it matches current operator
                if (isset($data['rc_number']) && !empty($data['rc_number'])) {
                    if (($operator->rc_number ?? null) !== $data['rc_number']) {
                        $failedRecords[] = [
                            'row' => $rowNumber,
                            'data' => $data,
                            'errors' => ['rc_number' => ['RC number does not match current operator']]
                        ];
                        continue;
                    }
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
                    
                    // Look up taxpayer by tax_id
                    $taxpayer = Taxpayer::where('tax_id', $data['tax_id'])->first();
                    
                    if (!$taxpayer) {
                        // Create taxpayer if not exists
                        $punterName = $data['punter_full_name'] ?? 'Unknown';
                        $nameParts = explode(' ', (string) $punterName, 2);
                        $firstName = $nameParts[0] ?? 'Unknown';
                        $lastName = $nameParts[1] ?? '';
                        
                        $taxpayer = Taxpayer::create([
                            'tax_id' => $data['tax_id'],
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
                        'punter_full_name' => $data['punter_full_name'] ?? null,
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
                    Log::error('Tax bill CSV upload error: ' . $e->getMessage());
                    $failedRecords[] = [
                        'row' => $rowNumber,
                        'data' => $data,
                        'errors' => ['system' => [$e->getMessage()]]
                    ];
                }
            }
        } catch (\Exception $e) {
            Log::error('CSV upload error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while processing the CSV file: ' . $e->getMessage()
            ], 500);
        }
        
        $totalRecords = count($records);
        $failedCount = count($failedRecords);
        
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
        
        $result = [
            'success' => $failedCount === 0,
            'message' => "Processed $totalRecords records: $successCount successful, $failedCount failed",
            'total_records' => $totalRecords,
            'success_count' => $successCount,
            'failed_count' => $failedCount,
            'failed_records' => $failedRecords
        ];
        
        if ($hasDateFormatErrors) {
            $result['date_format_errors'] = $dateFormatErrors;
        }
        
        return response()->json($result, $failedCount > 0 ? 422 : 200);
    }

    /**
     * File withholding tax for winners within timeframe.
     */
    public function fileWithholdingTax(Request $request)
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
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
            'include_billed' => 'boolean',
        ]);

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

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
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$user || (!$isOperator && !$isOperatorStaff)) {
            return response()->json(['success' => false, 'message' => 'Access denied. Only operators and operator staff can access this resource.'], 403);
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

    /**
     * Display payment gateway selection page for a tax bill.
     */
    public function paymentGateway(TaxBill $taxBill)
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

        // Ensure the tax bill belongs to the authenticated operator
        if ($taxBill->operator_id !== $operator->id) {
            abort(403, 'Access denied. This tax bill does not belong to your organization.');
        }

        // Load necessary relationships
        $taxBill->load(['taxpayer', 'operator', 'transactions']);

        return Inertia::render('Operator/TaxBills/PaymentGateway', [
            'taxBill' => $taxBill,
            'operator' => $user->operator,
        ]);
    }
}
