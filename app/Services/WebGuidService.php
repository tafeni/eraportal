<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WebGuidService
{
    protected $apiUrl;
    protected $state;
    protected $key;
    protected $clientId;

    public function __construct()
    {
        $this->apiUrl = config('services.webguid.url');
        $this->state = config('services.webguid.state');
        $this->key = config('services.webguid.key');
        $this->clientId = config('services.webguid.client_id');
    }

    /**
     * Generate a WebGuid for a tax bill
     * 
     * @param string $pid Operator RC Number
     * @param string $amount Total tax amount
     * @param string $agencyCode Agency code
     * @param string $revenueCode Revenue code
     * @param string $assessmentRef Assessment reference (optional)
     * @param string $appliedDate Applied date (optional)
     * @return array Response from the WebGuid API
     */
    public function generateWebGuid($pid, $amount, $agencyCode, $revenueCode, $assessmentRef = null, $appliedDate = null)
    {
        try {
            // Log input parameters for debugging
            Log::debug('WebGuid Hash Input Parameters', [
                'pid' => $pid,
                'state' => $this->state,
                'amount' => $amount,
                'key' => substr($this->key, 0, 3) . '***' // Only log first 3 chars of key for security
            ]);
            
            // Compute the hash using SHA512: SHA512(KEY + PID + State + Amount)
            $hashInput = $this->key . $pid . $this->state . $amount;
            
            // Log hash input (with masked key) for debugging
            $maskedHashInput = substr($this->key, 0, 3) . '***' . $pid . $this->state . $amount;
            Log::debug('WebGuid Hash Input String', ['hash_input' => $maskedHashInput]);
            
            $hash = hash('sha512', $hashInput);
            
            // Log the generated hash for debugging
            Log::debug('WebGuid Generated Hash', [
                'hash' => substr($hash, 0, 10) . '...' . substr($hash, -10), // Only log part of the hash
                'hash_length' => strlen($hash)
            ]);

            // Prepare the request data
            $data = [
                'Pid' => $pid,
                'State' => $this->state,
                'Amount' => (string) $amount,
                'AgencyCode' => $agencyCode,
                'RevCode' => $revenueCode,
                'AppliedDate' => $appliedDate ?? now()->format('F Y'),
                'AssessmentRef' => $assessmentRef ?? 'GTProPortal-TaxBill-' . time(),
                'Hash' => $hash,
                'clientId' => $this->clientId
            ];

            Log::info('WebGuid API Request', [
                'url' => $this->apiUrl,
                'data' => array_merge(
                    array_diff_key($data, ['Hash' => '']), 
                    ['Hash' => substr($hash, 0, 10) . '...' . substr($hash, -10)]
                )
            ]);

            // Make the API request
            $response = Http::post($this->apiUrl, $data);
            
            // Log the response
            Log::info('WebGuid API Response', ['response' => $response->json()]);

            // Check if the request was successful
            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json()
                ];
            }

            // Return error response
            return [
                'success' => false,
                'message' => 'WebGuid API request failed',
                'data' => $response->json()
            ];
        } catch (\Exception $e) {
            Log::error('WebGuid API Error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return [
                'success' => false,
                'message' => 'An error occurred while generating WebGuid: ' . $e->getMessage()
            ];
        }
    }
}
