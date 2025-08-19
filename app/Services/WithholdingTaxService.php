<?php

namespace App\Services;

use App\Models\Transaction;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class WithholdingTaxService
{
    protected $apiUrl;
    protected $clientId;
    protected $apiKey;
    protected $state;

    public function __construct()
    {
        $this->apiUrl = 'http://xxsg.ebs-rcm.com/Interface/withholdingtax';
        $this->clientId = config('services.webguid.client_id');
        $this->apiKey = config('services.webguid.key'); // Fixed: use 'key' instead of 'api_key'
        $this->state = 'XXSG';
    }

    /**
     * Submit a transaction to the Withholding Tax API
     */
    public function submitTransaction(Transaction $transaction, $operator): array
    {
        try {
            // Prepare the data for API submission
            $data = $this->prepareTransactionData($transaction, $operator);
            
            Log::info("Submitting WHT data for transaction: {$transaction->id}", $data);
            
            // Make the API call
            $response = Http::timeout(30)->post($this->apiUrl, $data);
            
            Log::info("WHT API Response for transaction: {$transaction->id}", [
                'status' => $response->status(),
                'body' => $response->body()
            ]);
            
            if ($response->successful()) {
                $responseData = $response->json();
                
                if (isset($responseData['status']) && $responseData['status'] === 'SUCCESS') {
                    return [
                        'success' => true,
                        'data' => $responseData
                    ];
                } else {
                    return [
                        'success' => false,
                        'error' => $responseData
                    ];
                }
            } else {
                return [
                    'success' => false,
                    'error' => [
                        'status' => 'FAILED',
                        'statusMessage' => 'HTTP Error: ' . $response->status(),
                        'response_body' => $response->body()
                    ]
                ];
            }
        } catch (\Exception $e) {
            Log::error("WHT API submission error for transaction: {$transaction->id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'error' => [
                    'status' => 'FAILED',
                    'statusMessage' => 'Exception: ' . $e->getMessage()
                ]
            ];
        }
    }

    /**
     * Prepare transaction data for API submission
     */
    protected function prepareTransactionData(Transaction $transaction, $operator): array
    {
        // Generate transfer reference (8 characters alphanumeric)
        $transferRef = $this->generateTransferRef();
        
        // Prepare data
        $transId = $transaction->transaction_reference;
        $coyRemitterId = $operator->rc_number;
        $beneficiaryType = 'N'; // Always default as "N"
        $beneficiaryPayerId = $transaction->taxpayer->tax_id ?? $transaction->tax_id;
        $amount = rtrim(rtrim(number_format($transaction->tax_amount, 2, '.', ''), '0'), '.'); // Remove trailing zeros and decimal
        $appliedDate = 'WHT-' . Carbon::parse($transaction->transaction_date)->format('Y');
        $entryDate = Carbon::parse($transaction->created_at)->format('d/M/Y');
        $clientId = $this->clientId;
        $state = $this->state;
        
        // Generate hash: SHA512(Key + TransId + Amount + CoyRemitterId + State)
        $hash = $this->generateHash($transId, $amount, $coyRemitterId, $state);
        
        return [
            'transid' => $transId,
            'transferref' => $transferRef,
            'coyRemitterid' => $coyRemitterId,
            'beneficiarytype' => $beneficiaryType,
            'Beneficiarypayerid' => $beneficiaryPayerId,
            'amount' => $amount,
            'AppliedDate' => $appliedDate,
            'entrydate' => $entryDate,
            'Clientid' => $clientId,
            'Hash' => $hash,
            'state' => $state
        ];
    }

    /**
     * Generate SHA512 hash as per API requirements
     * Hash Computation: SHA512(Key + TransId + Amount + CoyRemitterId + State)
     */
    protected function generateHash(string $transId, string $amount, string $coyRemitterId, string $state): string
    {
        // Concatenate strings exactly like Python example: Key + TransId + Amount + CoyRemitterId + State
        $hashString = $this->apiKey . $transId . $amount . $coyRemitterId . $state;
        
        // Log the exact string being hashed for debugging
        \Log::info('Hash input string for transaction', [
            'api_key' => $this->apiKey,
            'trans_id' => $transId,
            'amount' => $amount,
            'coy_remitter_id' => $coyRemitterId,
            'state' => $state,
            'concatenated_string' => $hashString
        ]);
        
        // Generate SHA512 hash (PHP hash function handles UTF-8 encoding automatically)
        $hash = hash('sha512', $hashString);
        
        \Log::info('Generated hash', ['hash' => $hash]);
        
        return $hash;
    }

    /**
     * Generate a random 8-character alphanumeric transfer reference
     */
    protected function generateTransferRef(): string
    {
        $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $transferRef = '';
        
        for ($i = 0; $i < 8; $i++) {
            $transferRef .= $characters[rand(0, strlen($characters) - 1)];
        }
        
        return $transferRef;
    }

    /**
     * Submit multiple transactions in batch
     */
    public function submitBatchTransactions(array $transactionIds, $operator): array
    {
        $results = [
            'total' => count($transactionIds),
            'submitted' => 0,
            'failed' => 0,
            'errors' => []
        ];

        foreach ($transactionIds as $transactionId) {
            try {
                $transaction = Transaction::with('taxpayer')->find($transactionId);
                
                if (!$transaction) {
                    $results['failed']++;
                    $results['errors'][] = "Transaction {$transactionId} not found";
                    continue;
                }

                // Validate required data
                $validation = $this->validateTransactionData($transaction);
                if (!$validation['valid']) {
                    $results['failed']++;
                    $results['errors'][] = "Transaction {$transactionId}: " . $validation['error'];
                    continue;
                }

                // Dispatch job for this transaction
                \App\Jobs\SubmitWithholdingTaxJob::dispatch($transaction, $operator);
                $results['submitted']++;
                
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = "Transaction {$transactionId}: " . $e->getMessage();
                Log::error("Error dispatching WHT job for transaction {$transactionId}", [
                    'error' => $e->getMessage()
                ]);
            }
        }

        return $results;
    }

    /**
     * Validate transaction data before submission
     */
    protected function validateTransactionData(Transaction $transaction): array
    {
        // Check if transaction has required tax_id
        $taxId = $transaction->taxpayer->tax_id ?? $transaction->tax_id;
        if (empty($taxId)) {
            return [
                'valid' => false,
                'error' => 'Transaction missing tax_id (Beneficiary Payer ID)'
            ];
        }

        // Check if transaction has tax amount
        if (empty($transaction->tax_amount) || $transaction->tax_amount <= 0) {
            return [
                'valid' => false,
                'error' => 'Transaction missing or invalid tax amount'
            ];
        }

        // Check if transaction is billed
        if ($transaction->status !== 'billed') {
            return [
                'valid' => false,
                'error' => 'Transaction is not in billed status'
            ];
        }

        return ['valid' => true];
    }
}
