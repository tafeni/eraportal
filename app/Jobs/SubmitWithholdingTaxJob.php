<?php

namespace App\Jobs;

use App\Models\Transaction;
use App\Services\WithholdingTaxService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SubmitWithholdingTaxJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $transaction;
    protected $operator;

    /**
     * Create a new job instance.
     */
    public function __construct(Transaction $transaction, $operator)
    {
        $this->transaction = $transaction;
        $this->operator = $operator;
    }

    /**
     * Execute the job.
     */
    public function handle(WithholdingTaxService $whtService): void
    {
        try {
            Log::info("Starting WHT submission for transaction: {$this->transaction->id}");
            
            // Submit to Withholding Tax API
            $response = $whtService->submitTransaction($this->transaction, $this->operator);
            
            if ($response['success']) {
                // Update transaction with success status
                $this->transaction->update([
                    'wht_status' => 'submitted',
                    'wht_response' => $response['data'],
                    'wht_receipt_url' => $response['data']['receipt'] ?? null,
                    'wht_submitted_at' => now(),
                ]);
                
                Log::info("WHT submission successful for transaction: {$this->transaction->id}", [
                    'receipt' => $response['data']['receipt'] ?? null
                ]);
            } else {
                // Update transaction with failure status
                $this->transaction->update([
                    'wht_status' => 'failed',
                    'wht_response' => $response['error'],
                    'wht_submitted_at' => now(),
                ]);
                
                Log::error("WHT submission failed for transaction: {$this->transaction->id}", [
                    'error' => $response['error']
                ]);
            }
        } catch (\Exception $e) {
            Log::error("WHT submission job failed for transaction: {$this->transaction->id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            // Update transaction with error status
            $this->transaction->update([
                'wht_status' => 'error',
                'wht_response' => ['error' => $e->getMessage()],
                'wht_submitted_at' => now(),
            ]);
            
            throw $e;
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error("WHT submission job permanently failed for transaction: {$this->transaction->id}", [
            'error' => $exception->getMessage()
        ]);
        
        // Update transaction with permanent failure status
        $this->transaction->update([
            'wht_status' => 'failed',
            'wht_response' => ['error' => 'Job failed: ' . $exception->getMessage()],
            'wht_submitted_at' => now(),
        ]);
    }
}
