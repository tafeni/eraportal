<?php

namespace App\Jobs;

use App\Models\Taxpayer;
use App\Services\PayerIdRegistrationService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Exception;

class RegisterPayerIdJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $taxpayerId;
    protected $operatorId;

    /**
     * Create a new job instance.
     */
    public function __construct($taxpayerId, $operatorId)
    {
        $this->taxpayerId = $taxpayerId;
        $this->operatorId = $operatorId;
    }

    /**
     * Execute the job.
     */
    public function handle(PayerIdRegistrationService $payerIdService)
    {
        try {
            $taxpayer = Taxpayer::find($this->taxpayerId);
            
            if (!$taxpayer) {
                Log::error("PayerID Registration: Taxpayer not found", [
                    'taxpayer_id' => $this->taxpayerId,
                    'operator_id' => $this->operatorId
                ]);
                return;
            }

            // Skip if taxpayer already has a tax_id
            if ($taxpayer->tax_id) {
                Log::info("PayerID Registration: Taxpayer already has tax_id", [
                    'taxpayer_id' => $this->taxpayerId,
                    'tax_id' => $taxpayer->tax_id
                ]);
                return;
            }

            // Validate required fields
            $validationErrors = $this->validateTaxpayerData($taxpayer);
            if (!empty($validationErrors)) {
                Log::error("PayerID Registration: Validation failed", [
                    'taxpayer_id' => $this->taxpayerId,
                    'errors' => $validationErrors
                ]);
                return;
            }

            Log::info("PayerID Registration: Starting registration", [
                'taxpayer_id' => $this->taxpayerId,
                'taxpayer_name' => $taxpayer->first_name . ' ' . $taxpayer->last_name
            ]);

            // Register PayerID
            $result = $payerIdService->registerPayerId($taxpayer);

            if ($result['success']) {
                // Update taxpayer with the new Pid
                $taxpayer->update(['tax_id' => $result['pid']]);
                
                Log::info("PayerID Registration: Success", [
                    'taxpayer_id' => $this->taxpayerId,
                    'pid' => $result['pid'],
                    'message' => $result['message']
                ]);
            } else {
                Log::error("PayerID Registration: Failed", [
                    'taxpayer_id' => $this->taxpayerId,
                    'error' => $result['error'],
                    'response' => $result['response'] ?? null
                ]);
            }

        } catch (Exception $e) {
            Log::error("PayerID Registration: Exception occurred", [
                'taxpayer_id' => $this->taxpayerId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            // Re-throw the exception to mark the job as failed
            throw $e;
        }
    }

    /**
     * Validate taxpayer data for PayerID registration
     */
    private function validateTaxpayerData(Taxpayer $taxpayer): array
    {
        $errors = [];

        if (empty($taxpayer->first_name)) {
            $errors[] = 'First name is required';
        }

        if (empty($taxpayer->last_name)) {
            $errors[] = 'Last name is required';
        }

        if (empty($taxpayer->nin)) {
            $errors[] = 'NIN is required';
        }

        if (empty($taxpayer->phone)) {
            $errors[] = 'Phone number is required';
        }

        if (empty($taxpayer->address)) {
            $errors[] = 'Address is required';
        }

        if (empty($taxpayer->email)) {
            $errors[] = 'Email is required';
        }

        if (empty($taxpayer->date_of_birth)) {
            $errors[] = 'Date of birth is required';
        }

        if (empty($taxpayer->gender)) {
            $errors[] = 'Gender is required';
        }

        return $errors;
    }

    /**
     * The number of times the job may be attempted.
     */
    public $tries = 3;

    /**
     * The number of seconds to wait before retrying the job.
     */
    public $backoff = [60, 120, 300]; // 1 minute, 2 minutes, 5 minutes
}
