<?php

namespace App\Services;

use App\Models\Taxpayer;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;
use Exception;

class PayerIdRegistrationService
{
    private $apiUrl;
    private $clientId;
    private $key;
    private $state;

    public function __construct()
    {
        $this->apiUrl = config('services.payerid.api_url');
        $this->clientId = config('services.payerid.client_id');
        $this->key = config('services.payerid.key');
        $this->state = config('services.payerid.state');
    }

    /**
     * Register PayerID for a taxpayer using NIN
     */
    public function registerPayerId(Taxpayer $taxpayer): array
    {
        try {
            // Prepare the data for API call
            $data = $this->prepareApiData($taxpayer);
            
            // Log the complete API request payload (with sensitive data masked)
            $logData = array_merge($data, [
                'Hash' => '[REDACTED - Length: ' . strlen($data['Hash']) . ']',
                'clientId' => '[REDACTED]',
                'NINNumber' => '[REDACTED - Length: ' . strlen($data['NINNumber']) . ']'
            ]);
            
            Log::info("PayerID Registration: API Request Payload", [
                'taxpayer_id' => $taxpayer->id,
                'api_url' => $this->apiUrl,
                'request_data' => $logData,
                'timestamp' => now()->toISOString()
            ]);

            // Log the raw payload for debugging (separate log entry)
            Log::channel('payerid_debug')->info("PayerID API Request - Raw Payload", [
                'taxpayer_id' => $taxpayer->id,
                'api_url' => $this->apiUrl,
                'method' => 'POST',
                'headers' => [
                    'Content-Type' => 'application/json',
                    'User-Agent' => 'Laravel/PayerID-Registration'
                ],
                'payload' => $data,
                'timestamp' => now()->toISOString()
            ]);

            // Make API call
            $response = Http::timeout(30)
                ->post($this->apiUrl, $data);

            // Log the complete API response
            Log::info("PayerID Registration: API Response", [
                'taxpayer_id' => $taxpayer->id,
                'status_code' => $response->status(),
                'response_headers' => $response->headers(),
                'response_body' => $response->body(),
                'response_size' => strlen($response->body()),
                'timestamp' => now()->toISOString()
            ]);

            // Log detailed response for debugging
            Log::channel('payerid_debug')->info("PayerID API Response - Complete", [
                'taxpayer_id' => $taxpayer->id,
                'request_url' => $this->apiUrl,
                'response' => [
                    'status_code' => $response->status(),
                    'headers' => $response->headers(),
                    'body' => $response->body(),
                    'successful' => $response->successful(),
                    'failed' => $response->failed(),
                    'client_error' => $response->clientError(),
                    'server_error' => $response->serverError()
                ],
                'timestamp' => now()->toISOString()
            ]);

            if ($response->successful()) {
                $responseData = $response->json();
                
                if (isset($responseData['Status']) && $responseData['Status'] === 'SUCCESS') {
                    // Extract PID from the response
                    $pid = $this->extractPidFromResponse($responseData['Pid']);
                    
                    return [
                        'success' => true,
                        'pid' => $pid,
                        'message' => $responseData['StatusMessage'] ?? 'PayerID registered successfully',
                        'response' => $responseData
                    ];
                } else {
                    return [
                        'success' => false,
                        'error' => $responseData['StatusMessage'] ?? 'Unknown error occurred',
                        'response' => $responseData
                    ];
                }
            } else {
                $errorMessage = 'API request failed';
                
                if ($response->status() === 401) {
                    $errorMessage = 'Authentication failed';
                } elseif ($response->status() === 204) {
                    $errorMessage = 'No content returned from API';
                }

                return [
                    'success' => false,
                    'error' => $errorMessage,
                    'status_code' => $response->status(),
                    'response' => $response->body()
                ];
            }

        } catch (Exception $e) {
            // Log detailed exception information
            Log::error("PayerID Registration: Exception in registerPayerId", [
                'taxpayer_id' => $taxpayer->id,
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
                'timestamp' => now()->toISOString()
            ]);

            // Log to debug channel with more details
            Log::channel('payerid_debug')->error("PayerID API Exception - Detailed", [
                'taxpayer_id' => $taxpayer->id,
                'api_url' => $this->apiUrl,
                'exception' => [
                    'class' => get_class($e),
                    'message' => $e->getMessage(),
                    'code' => $e->getCode(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'trace' => $e->getTraceAsString()
                ],
                'taxpayer_data' => [
                    'id' => $taxpayer->id,
                    'name' => $taxpayer->first_name . ' ' . $taxpayer->last_name,
                    'has_nin' => !empty($taxpayer->nin),
                    'has_phone' => !empty($taxpayer->phone),
                    'has_email' => !empty($taxpayer->email),
                    'has_address' => !empty($taxpayer->address)
                ],
                'timestamp' => now()->toISOString()
            ]);

            return [
                'success' => false,
                'error' => 'Exception occurred: ' . $e->getMessage()
            ];
        }
    }

    /**
     * Prepare API data from taxpayer information
     */
    private function prepareApiData(Taxpayer $taxpayer): array
    {
        Log::channel('payerid_debug')->info("PayerID API Data Preparation - Start", [
            'taxpayer_id' => $taxpayer->id,
            'raw_data' => [
                'first_name' => $taxpayer->first_name,
                'middle_name' => $taxpayer->middle_name,
                'last_name' => $taxpayer->last_name,
                'gender' => $taxpayer->gender,
                'marital_status' => $taxpayer->marital_status,
                'date_of_birth' => $taxpayer->date_of_birth,
                'phone' => $taxpayer->phone,
                'email' => $taxpayer->email,
                'address' => $taxpayer->address,
                'nin' => '[REDACTED - Length: ' . strlen($taxpayer->nin ?? '') . ']',
                'bvn' => '[REDACTED - Length: ' . strlen($taxpayer->bvn ?? '') . ']'
            ],
            'timestamp' => now()->toISOString()
        ]);

        // Format date of birth
        $dateOfBirth = $this->formatDateOfBirth($taxpayer->date_of_birth);
        
        // Determine title based on gender
        $title = $this->determineTitle($taxpayer->gender);
        
        // Format marital status
        $maritalStatus = $this->formatMaritalStatus($taxpayer->marital_status);
        
        // Clean phone number
        $phoneNumber = $this->cleanPhoneNumber($taxpayer->phone);
        
        // Log hash generation inputs
        Log::channel('payerid_debug')->info("PayerID Hash Generation - Inputs", [
            'taxpayer_id' => $taxpayer->id,
            'hash_inputs' => [
                'key' => '[REDACTED - Length: ' . strlen($this->key) . ']',
                'type' => 'N',
                'phone_number' => $phoneNumber,
                'address' => $taxpayer->address,
                'state' => $this->state
            ],
            'hash_string_length' => strlen($this->key . 'N' . $phoneNumber . $taxpayer->address . $this->state),
            'timestamp' => now()->toISOString()
        ]);
        
        // Generate hash
        $hash = $this->generateHash($phoneNumber, $taxpayer->address);
        
        Log::channel('payerid_debug')->info("PayerID Hash Generation - Result", [
            'taxpayer_id' => $taxpayer->id,
            'hash_length' => strlen($hash),
            'hash_preview' => substr($hash, 0, 10) . '...' . substr($hash, -10),
            'timestamp' => now()->toISOString()
        ]);

        $apiData = [
            'type' => 'N', // NIN type
            'title' => $title,
            'sex' => strtoupper(substr($taxpayer->gender ?? 'M', 0, 1)),
            'lastName' => strtoupper($taxpayer->last_name),
            'firstName' => strtoupper($taxpayer->first_name),
            'middleName' => strtoupper($taxpayer->middle_name ?? ''),
            'maritalStatus' => $maritalStatus,
            'dateOfBirth' => $dateOfBirth,
            'PhoneNumber' => $phoneNumber,
            'email' => $taxpayer->email,
            'address' => $taxpayer->address,
            'NINNumber' => $taxpayer->nin,
            'userPid' => (string)$taxpayer->id, // Use taxpayer ID as userPid
            'Hash' => $hash,
            'clientId' => $this->clientId,
            'state' => $this->state
        ];

        // Log the final prepared API data (with sensitive fields masked)
        Log::channel('payerid_debug')->info("PayerID API Data Preparation - Complete", [
            'taxpayer_id' => $taxpayer->id,
            'prepared_data' => array_merge($apiData, [
                'Hash' => '[REDACTED - Length: ' . strlen($hash) . ']',
                'clientId' => '[REDACTED]',
                'NINNumber' => '[REDACTED - Length: ' . strlen($taxpayer->nin) . ']'
            ]),
            'data_transformations' => [
                'original_dob' => $taxpayer->date_of_birth,
                'formatted_dob' => $dateOfBirth,
                'original_phone' => $taxpayer->phone,
                'cleaned_phone' => $phoneNumber,
                'original_gender' => $taxpayer->gender,
                'formatted_sex' => strtoupper(substr($taxpayer->gender ?? 'M', 0, 1)),
                'original_marital_status' => $taxpayer->marital_status,
                'formatted_marital_status' => $maritalStatus,
                'determined_title' => $title
            ],
            'timestamp' => now()->toISOString()
        ]);

        return $apiData;
    }

    /**
     * Generate SHA512 hash as per API specification
     * Hash Computation: SHA512(Key + Type + PhoneNumber + Address + State)
     */
    private function generateHash(string $phoneNumber, string $address): string
    {
        $hashString = $this->key . 'N' . $phoneNumber . $address . $this->state;
        return strtoupper(hash('sha512', $hashString));
    }

    /**
     * Format date of birth to API expected format
     */
    private function formatDateOfBirth($dateOfBirth): string
    {
        if (!$dateOfBirth) {
            return '01-January-1990'; // Default fallback
        }

        try {
            $date = Carbon::parse($dateOfBirth);
            return $date->format('d-F-Y');
        } catch (Exception $e) {
            Log::warning("PayerID Registration: Invalid date of birth format", [
                'date_of_birth' => $dateOfBirth,
                'error' => $e->getMessage()
            ]);
            return '01-January-1990'; // Default fallback
        }
    }

    /**
     * Determine title based on gender
     */
    private function determineTitle(?string $gender): string
    {
        if (!$gender) {
            return 'Mr';
        }

        return strtolower($gender) === 'female' ? 'Mrs' : 'Mr';
    }

    /**
     * Format marital status for API
     */
    private function formatMaritalStatus(?string $maritalStatus): string
    {
        if (!$maritalStatus) {
            return 'S'; // Single as default
        }

        $status = strtolower($maritalStatus);
        
        if (in_array($status, ['married', 'marriage'])) {
            return 'M';
        } elseif (in_array($status, ['divorced'])) {
            return 'D';
        } elseif (in_array($status, ['widowed', 'widow'])) {
            return 'W';
        } else {
            return 'S'; // Single as default
        }
    }

    /**
     * Clean and format phone number
     */
    private function cleanPhoneNumber(?string $phone): string
    {
        if (!$phone) {
            return '00000000000'; // Default fallback
        }

        // Remove all non-numeric characters
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        
        // Ensure it's at least 11 digits
        if (strlen($cleaned) < 11) {
            $cleaned = str_pad($cleaned, 11, '0', STR_PAD_LEFT);
        }

        return $cleaned;
    }

    /**
     * Extract PID from API response
     * Example: "Payer Created:-ADEKUNLE YARO AZIKWE (N-7698735)"
     */
    private function extractPidFromResponse(string $pidResponse): string
    {
        // Try to extract the PID from parentheses
        if (preg_match('/\(([^)]+)\)/', $pidResponse, $matches)) {
            return $matches[1];
        }

        // If no parentheses found, return the full response
        return $pidResponse;
    }
}
