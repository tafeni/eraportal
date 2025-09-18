<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Operator;
use App\Models\Taxpayer;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ApiController extends Controller
{
    /**
     * Validate operator API key
     */
    private function validateApiKey(Request $request)
    {
        $apiKey = $request->header('X-API-KEY');
        
        if (!$apiKey) {
            return null;
        }
        
        return Operator::where('api_key', $apiKey)
            ->where('status', 'active')
            ->first();
    }
    
    /**
     * Submit a new winning transaction
     */
    public function submitTransaction(Request $request)
    {
        // Validate API key
        $operator = $this->validateApiKey($request);
        
        if (!$operator) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing API key',
            ], 401);
        }
        
        // Validate request data
        $validator = Validator::make($request->all(), [
            'tax_id' => 'required|string|exists:taxpayers,tax_id',
            'transaction_reference' => 'required|string|unique:transactions',
            'bet_amount' => 'required|numeric|min:0',
            'winning_amount' => 'required|numeric|min:0',
            'transaction_date' => 'required|date',
        ]);
        
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }
        
        $validated = $validator->validated();
        
        // Find the taxpayer by tax ID
        $taxpayer = Taxpayer::where('tax_id', $validated['tax_id'])->first();
        
        if (!$taxpayer) {
            return response()->json([
                'success' => false,
                'message' => 'Taxpayer not found',
            ], 404);
        }
        
        // Calculate tax amount (5% of NET winnings: winning_amount - bet_amount)
        $taxRate = 0.05; // This could be configurable in settings
        $netWinnings = $validated['winning_amount'] - $validated['bet_amount'];
        $taxAmount = max(0, $netWinnings * $taxRate); // Ensure tax amount is not negative
        
        // Create the transaction
        $transaction = Transaction::create([
            'operator_id' => $operator->id,
            'taxpayer_id' => $taxpayer->id,
            'transaction_reference' => $validated['transaction_reference'],
            'punter_full_name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
            'punter_bvn' => $taxpayer->bvn,
            'punter_nin' => $taxpayer->nin,
            'punter_email' => $taxpayer->email,
            'punter_telephone' => $taxpayer->telephone,
            'punter_gender' => $taxpayer->gender,
            'punter_contact_address' => $taxpayer->contact_address,
            'bet_amount' => $validated['bet_amount'],
            'winning_amount' => $validated['winning_amount'],
            'tax_amount' => $taxAmount,
            'transaction_date' => $validated['transaction_date'],
            'status' => 'processed',
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Transaction recorded successfully',
            'data' => [
                'transaction_id' => $transaction->id,
                'tax_amount' => $taxAmount,
            ],
        ]);
    }
    
    /**
     * Verify a taxpayer ID
     */
    public function verifyTaxpayer(Request $request)
    {
        // Validate API key
        $operator = $this->validateApiKey($request);
        
        if (!$operator) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing API key',
            ], 401);
        }
        
        // Validate request data
        $validator = Validator::make($request->all(), [
            'tax_id' => 'required|string',
        ]);
        
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }
        
        // Find the taxpayer by tax ID
        $taxpayer = Taxpayer::where('tax_id', $request->tax_id)
            ->where('status', 'active')
            ->first();
        
        if (!$taxpayer) {
            return response()->json([
                'success' => false,
                'message' => 'Taxpayer not found or inactive',
            ], 404);
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Taxpayer verified',
            'data' => [
                'tax_id' => $taxpayer->tax_id,
                'name' => $taxpayer->full_name,
                'status' => $taxpayer->status,
            ],
        ]);
    }
    
    /**
     * Get operator's tax bills
     */
    public function getTaxBills(Request $request)
    {
        // Validate API key
        $operator = $this->validateApiKey($request);
        
        if (!$operator) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing API key',
            ], 401);
        }
        
        // Get tax bills for this operator
        $taxBills = $operator->taxBills()
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->period_start, function ($query, $periodStart) {
                $query->where('period_start', '>=', $periodStart);
            })
            ->when($request->period_end, function ($query, $periodEnd) {
                $query->where('period_end', '<=', $periodEnd);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($taxBill) {
                return [
                    'id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'period_start' => $taxBill->period_start,
                    'period_end' => $taxBill->period_end,
                    'total_amount' => $taxBill->total_amount,
                    'status' => $taxBill->status,
                    'due_date' => $taxBill->due_date,
                    'payment_date' => $taxBill->payment_date,
                    'created_at' => $taxBill->created_at,
                ];
            });
        
        return response()->json([
            'success' => true,
            'data' => $taxBills,
        ]);
    }
    
    /**
     * Get transactions for a specific tax bill
     */
    public function getTaxBillTransactions(Request $request, $billReference)
    {
        // Validate API key
        $operator = $this->validateApiKey($request);
        
        if (!$operator) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing API key',
            ], 401);
        }
        
        // Find the tax bill
        $taxBill = $operator->taxBills()
            ->where('bill_reference', $billReference)
            ->first();
        
        if (!$taxBill) {
            return response()->json([
                'success' => false,
                'message' => 'Tax bill not found',
            ], 404);
        }
        
        // Get transactions for this tax bill
        $transactions = $taxBill->transactions()
            ->with('taxpayer:id,tax_id,first_name,last_name')
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'transaction_reference' => $transaction->transaction_reference,
                    'taxpayer' => [
                        'tax_id' => $transaction->taxpayer->tax_id,
                        'name' => $transaction->taxpayer->full_name,
                    ],
                    'bet_amount' => $transaction->bet_amount,
                    'winning_amount' => $transaction->winning_amount,
                    'tax_amount' => $transaction->tax_amount,
                    'transaction_date' => $transaction->transaction_date,
                ];
            });
        
        return response()->json([
            'success' => true,
            'data' => [
                'tax_bill' => [
                    'bill_reference' => $taxBill->bill_reference,
                    'period_start' => $taxBill->period_start,
                    'period_end' => $taxBill->period_end,
                    'total_amount' => $taxBill->total_amount,
                    'status' => $taxBill->status,
                    'due_date' => $taxBill->due_date,
                ],
                'transactions' => $transactions,
            ],
        ]);
    }
    
    /**
     * Submit a winning record with full punter details
     * This endpoint automatically creates taxpayer records if they don't exist
     */
    public function submitWinningRecord(Request $request)
    {
        // Validate API key
        $operator = $this->validateApiKey($request);
        
        if (!$operator) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing API key',
            ], 401);
        }
        
        // Validate request data
        $validator = Validator::make($request->all(), [
            'fullname' => 'required|string|max:255',
            'type_of_game' => 'required|string|max:100',
            'total_amount_won' => 'required|numeric|min:0',
            'date_of_transaction' => 'required|date',
            'bvn' => 'required|string|size:11',
            'nin' => 'required|string|size:11',
            'email' => 'required|email|max:255',
            'contact_address' => 'required|string|max:500',
            'telephone' => 'required|string|max:20',
            'marital_status' => 'required|in:single,married,divorced,widowed',
            'gender' => 'required|in:male,female',
            'transaction_reference' => 'required|string|unique:transactions,transaction_reference',
            'bet_amount' => 'numeric|min:0|nullable',
        ]);
        
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }
        
        $validated = $validator->validated();
        
        try {
            // Check if taxpayer already exists (by BVN or NIN)
            $taxpayer = Taxpayer::where('bvn', $validated['bvn'])
                ->orWhere('nin', $validated['nin'])
                ->first();
            
            if (!$taxpayer) {
                // Split fullname into first and last name
                $nameParts = explode(' ', trim($validated['fullname']), 2);
                $firstName = $nameParts[0];
                $lastName = isset($nameParts[1]) ? $nameParts[1] : '';
                
                // Generate a unique tax ID
                $taxId = $this->generateTaxId();
                
                // Create new taxpayer record
                $taxpayer = Taxpayer::create([
                    'tax_id' => $taxId,
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'bvn' => $validated['bvn'],
                    'nin' => $validated['nin'],
                    'email' => $validated['email'],
                    'phone' => $validated['telephone'],
                    'address' => $validated['contact_address'],
                    'gender' => $validated['gender'],
                    'marital_status' => $validated['marital_status'],
                    'type_of_game' => $validated['type_of_game'],
                    'status' => 'active',
                    'registration_date' => now(),
                ]);
                
                $isNewTaxpayer = true;
            } else {
                // Update existing taxpayer with any new information
                $nameParts = explode(' ', trim($validated['fullname']), 2);
                $firstName = $nameParts[0];
                $lastName = isset($nameParts[1]) ? $nameParts[1] : '';
                
                $taxpayer->update([
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'email' => $validated['email'],
                    'phone' => $validated['telephone'],
                    'address' => $validated['contact_address'],
                    'gender' => $validated['gender'],
                    'marital_status' => $validated['marital_status'],
                    'type_of_game' => $validated['type_of_game'],
                ]);
                
                $isNewTaxpayer = false;
            }
            
            // Calculate tax amount (5% of NET winnings: total_amount_won - bet_amount)
            $taxRate = 0.05; // This could be configurable in settings
            $betAmount = $validated['bet_amount'] ?? 0; // Default to 0 if not provided
            $netWinnings = $validated['total_amount_won'] - $betAmount;
            $taxAmount = max(0, $netWinnings * $taxRate); // Ensure tax amount is not negative
            
            // Create the transaction
            $transaction = Transaction::create([
                'operator_id' => $operator->id,
                'taxpayer_id' => $taxpayer->id,
                'transaction_reference' => $validated['transaction_reference'],
                'punter_full_name' => $validated['fullname'],
                'punter_bvn' => $validated['bvn'],
                'punter_nin' => $validated['nin'],
                'punter_email' => $validated['email'],
                'punter_telephone' => $validated['telephone'],
                'punter_gender' => $validated['gender'],
                'punter_contact_address' => $validated['contact_address'],
                'bet_amount' => $validated['bet_amount'] ?? 0,
                'winning_amount' => $validated['total_amount_won'],
                'tax_amount' => $taxAmount,
                'transaction_date' => $validated['date_of_transaction'],
                'status' => 'processed',
            ]);
            
            return response()->json([
                'success' => true,
                'message' => 'Winning record processed successfully',
                'data' => [
                    'transaction_id' => $transaction->id,
                    'taxpayer_id' => $taxpayer->tax_id,
                    'taxpayer_created' => $isNewTaxpayer,
                    'tax_amount' => $taxAmount,
                    'taxpayer_name' => $taxpayer->full_name,
                ],
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to process winning record',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Generate a unique tax ID
     */
    private function generateTaxId()
    {
        do {
            $taxId = 'TAX' . str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);
        } while (Taxpayer::where('tax_id', $taxId)->exists());
        
        return $taxId;
    }
    
    /**
     * Get API documentation and endpoints
     */
    public function documentation()
    {
        return response()->json([
            'api_version' => 'v1',
            'endpoints' => [
                'winning_records' => [
                    'method' => 'POST',
                    'url' => '/api/v1/winning-records',
                    'description' => 'Submit a winning record with full punter details. Automatically creates taxpayer records if they don\'t exist.',
                    'headers' => [
                        'X-API-KEY' => 'Your operator API key',
                        'Content-Type' => 'application/json',
                    ],
                    'required_fields' => [
                        'fullname' => 'string (max 255 chars) - Full name of the punter',
                        'type_of_game' => 'string (max 100 chars) - Type of betting game',
                        'total_amount_won' => 'numeric (min 0) - Total amount won by punter',
                        'date_of_transaction' => 'date (YYYY-MM-DD) - Date of the winning transaction',
                        'bvn' => 'string (11 chars) - Bank Verification Number',
                        'nin' => 'string (11 chars) - National Identification Number',
                        'email' => 'email - Punter\'s email address',
                        'contact_address' => 'string (max 500 chars) - Punter\'s contact address',
                        'telephone' => 'string (max 20 chars) - Punter\'s telephone number',
                        'marital_status' => 'enum (single,married,divorced,widowed) - Marital status',
                        'gender' => 'enum (male,female) - Gender',
                        'transaction_reference' => 'string (unique) - Unique transaction reference',
                    ],
                    'optional_fields' => [
                        'bet_amount' => 'numeric (min 0) - Amount initially bet',
                    ],
                ],
                'transactions' => [
                    'method' => 'POST',
                    'url' => '/api/v1/transactions',
                    'description' => 'Submit a transaction for existing taxpayers only.',
                ],
                'taxpayer_verify' => [
                    'method' => 'POST',
                    'url' => '/api/v1/taxpayers/verify',
                    'description' => 'Verify if a taxpayer ID exists and is active.',
                ],
                'tax_bills' => [
                    'method' => 'GET',
                    'url' => '/api/v1/tax-bills',
                    'description' => 'Get tax bills for the authenticated operator.',
                ],
            ],
            'authentication' => 'Include your API key in the X-API-KEY header for all requests.',
            'tax_calculation' => 'Tax is automatically calculated at 5% of the NET winnings (winning_amount - bet_amount).',
        ]);
    }
}
