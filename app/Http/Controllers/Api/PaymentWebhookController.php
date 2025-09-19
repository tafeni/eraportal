<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TaxBill;
use App\Models\PaymentNotification;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PaymentWebhookController extends Controller
{
    /**
     * Handle payment gateway webhook notifications from IRS
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function handlePaymentNotification(Request $request)
    {
        try {
            // Log the incoming webhook request
            Log::info('Payment webhook received', [
                'payload' => $request->all(),
                'headers' => $request->headers->all(),
                'ip' => $request->ip(),
                'timestamp' => now()
            ]);

            // Validate the incoming payload
            $validator = Validator::make($request->all(), [
                'bankCode' => 'nullable|string|max:10',
                'bankName' => 'nullable|string|max:255',
                'channelCode' => 'nullable|string|max:50',
                'customerId' => 'nullable|string|max:255',
                'hash' => 'nullable|string|max:255',
                'narration' => 'nullable|string|max:500',
                'provider' => 'nullable|string|max:100',
                'reference' => 'required|string|max:255',
                'sessionId' => 'nullable|string|max:255',
                'sourceAccount' => 'nullable|string|max:50',
                'sourceAccountName' => 'nullable|string|max:255',
                'sourceBank' => 'nullable|string|max:255',
                'sourceBankCode' => 'nullable|string|max:10',
                'status' => 'required|string|max:50',
                'tranResponseCode' => 'nullable|string|max:10',
                'tranResponseMessage' => 'nullable|string|max:255',
                'transactionAmount' => 'required|string',
                'transactionDate' => 'required|string',
                'transactionFee' => 'nullable|string',
                'transactionReference' => 'required|string|max:255',
                'virtualAccountName' => 'nullable|string|max:255',
                'virtualAccountNo' => 'nullable|string|max:50'
            ]);

            if ($validator->fails()) {
                Log::error('Payment webhook validation failed', [
                    'errors' => $validator->errors(),
                    'payload' => $request->all()
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Invalid payload format',
                    'errors' => $validator->errors()
                ], 400);
            }

            $validatedData = $validator->validated();

            // Start database transaction
            DB::beginTransaction();

            try {
                // Store the payment notification for audit trail
                $paymentNotification = PaymentNotification::create([
                    'bank_code' => $validatedData['bankCode'] ?? null,
                    'bank_name' => $validatedData['bankName'] ?? null,
                    'channel_code' => $validatedData['channelCode'] ?? null,
                    'customer_id' => $validatedData['customerId'] ?? null,
                    'hash' => $validatedData['hash'] ?? null,
                    'narration' => $validatedData['narration'] ?? null,
                    'provider' => $validatedData['provider'] ?? null,
                    'reference' => $validatedData['reference'],
                    'session_id' => $validatedData['sessionId'] ?? null,
                    'source_account' => $validatedData['sourceAccount'] ?? null,
                    'source_account_name' => $validatedData['sourceAccountName'] ?? null,
                    'source_bank' => $validatedData['sourceBank'] ?? null,
                    'source_bank_code' => $validatedData['sourceBankCode'] ?? null,
                    'status' => $validatedData['status'],
                    'tran_response_code' => $validatedData['tranResponseCode'] ?? null,
                    'tran_response_message' => $validatedData['tranResponseMessage'] ?? null,
                    'transaction_amount' => $validatedData['transactionAmount'],
                    'transaction_date' => $this->parseTransactionDate($validatedData['transactionDate']),
                    'transaction_fee' => $validatedData['transactionFee'] ?? null,
                    'transaction_reference' => $validatedData['transactionReference'],
                    'virtual_account_name' => $validatedData['virtualAccountName'] ?? null,
                    'virtual_account_no' => $validatedData['virtualAccountNo'] ?? null,
                    'processed_at' => now(),
                    'raw_payload' => json_encode($request->all())
                ]);

                // Find the tax bill using the reference
                $taxBill = $this->findTaxBillByReference($validatedData['reference']);

                if (!$taxBill) {
                    Log::warning('Tax bill not found for payment notification', [
                        'reference' => $validatedData['reference'],
                        'transaction_reference' => $validatedData['transactionReference']
                    ]);

                    // Still save the notification but mark as unmatched
                    $paymentNotification->update(['status_note' => 'Tax bill not found']);
                    
                    DB::commit();

                    return response()->json([
                        'success' => true,
                        'message' => 'Payment notification received but tax bill not found',
                        'reference' => $validatedData['reference']
                    ], 200);
                }

                // Update tax bill status based on payment status
                $this->updateTaxBillStatus($taxBill, $validatedData, $paymentNotification);

                // Link the payment notification to the tax bill
                $paymentNotification->update(['tax_bill_id' => $taxBill->id]);

                DB::commit();

                Log::info('Payment notification processed successfully', [
                    'tax_bill_id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'payment_status' => $validatedData['status'],
                    'amount' => $validatedData['transactionAmount']
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Payment notification processed successfully',
                    'tax_bill_id' => $taxBill->id,
                    'bill_reference' => $taxBill->bill_reference,
                    'status' => $taxBill->status
                ], 200);

            } catch (\Exception $e) {
                DB::rollback();
                throw $e;
            }

        } catch (\Exception $e) {
            Log::error('Payment webhook processing failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'payload' => $request->all()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Internal server error processing payment notification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Find tax bill by reference number
     * 
     * @param string $reference
     * @return TaxBill|null
     */
    private function findTaxBillByReference($reference)
    {
        // Try exact match first
        $taxBill = TaxBill::where('bill_reference', $reference)->first();
        
        if ($taxBill) {
            return $taxBill;
        }

        // Try partial match (in case reference format differs)
        $taxBill = TaxBill::where('bill_reference', 'LIKE', "%{$reference}%")->first();
        
        if ($taxBill) {
            return $taxBill;
        }

        // Try reverse partial match
        return TaxBill::where('bill_reference', 'LIKE', "{$reference}%")->first();
    }

    /**
     * Update tax bill status based on payment notification
     * 
     * @param TaxBill $taxBill
     * @param array $paymentData
     * @param PaymentNotification $notification
     * @return void
     */
    private function updateTaxBillStatus(TaxBill $taxBill, array $paymentData, PaymentNotification $notification)
    {
        $status = strtolower($paymentData['status']);
        $amount = floatval($paymentData['transactionAmount']);
        
        // Map payment gateway statuses to our system statuses
        switch ($status) {
            case 'successful':
            case 'success':
            case 'completed':
            case 'paid':
                $newStatus = 'paid';
                $taxBill->paid_at = $this->parseTransactionDate($paymentData['transactionDate']);
                $taxBill->payment_reference = $paymentData['transactionReference'];
                $taxBill->payment_amount = $amount;
                $taxBill->payment_method = $paymentData['provider'] ?? 'Unknown';
                $taxBill->payment_channel = $paymentData['channelCode'] ?? 'Unknown';
                break;
                
            case 'failed':
            case 'error':
            case 'declined':
                $newStatus = 'failed';
                $taxBill->payment_failure_reason = $paymentData['tranResponseMessage'] ?? 'Payment failed';
                break;
                
            case 'pending':
            case 'processing':
                $newStatus = 'processing';
                break;
                
            default:
                $newStatus = 'pending';
                Log::warning('Unknown payment status received', [
                    'status' => $status,
                    'tax_bill_id' => $taxBill->id
                ]);
        }

        // Update tax bill
        $taxBill->status = $newStatus;
        $taxBill->last_payment_attempt = now();
        $taxBill->save();

        Log::info('Tax bill status updated', [
            'tax_bill_id' => $taxBill->id,
            'old_status' => $taxBill->getOriginal('status'),
            'new_status' => $newStatus,
            'payment_amount' => $amount,
            'payment_reference' => $paymentData['transactionReference']
        ]);
    }

    /**
     * Parse transaction date from various formats
     * 
     * @param string $dateString
     * @return Carbon
     */
    private function parseTransactionDate($dateString)
    {
        try {
            // Try common date formats
            $formats = [
                'Y-m-d H:i:s',
                'Y-m-d\TH:i:s\Z',
                'Y-m-d\TH:i:s.u\Z',
                'Y-m-d',
                'd/m/Y H:i:s',
                'd-m-Y H:i:s',
                'c', // ISO 8601
                'U'  // Unix timestamp
            ];

            foreach ($formats as $format) {
                try {
                    return Carbon::createFromFormat($format, $dateString);
                } catch (\Exception $e) {
                    continue;
                }
            }

            // If all else fails, try Carbon's parse method
            return Carbon::parse($dateString);
            
        } catch (\Exception $e) {
            Log::warning('Failed to parse transaction date', [
                'date_string' => $dateString,
                'error' => $e->getMessage()
            ]);
            
            // Return current timestamp as fallback
            return now();
        }
    }

    /**
     * Get webhook status and statistics
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getWebhookStatus()
    {
        try {
            $stats = [
                'total_notifications' => PaymentNotification::count(),
                'successful_payments' => PaymentNotification::where('status', 'successful')->count(),
                'failed_payments' => PaymentNotification::where('status', 'failed')->count(),
                'pending_payments' => PaymentNotification::where('status', 'pending')->count(),
                'last_notification' => PaymentNotification::latest()->first()?->created_at,
                'webhook_url' => url('/api/webhook/payment-notification'),
                'status' => 'active'
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve webhook status',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
