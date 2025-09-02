<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentNotification extends Model
{
    use HasFactory;

    protected $fillable = [
        'tax_bill_id',
        'bank_code',
        'bank_name',
        'channel_code',
        'customer_id',
        'hash',
        'narration',
        'provider',
        'reference',
        'session_id',
        'source_account',
        'source_account_name',
        'source_bank',
        'source_bank_code',
        'status',
        'tran_response_code',
        'tran_response_message',
        'transaction_amount',
        'transaction_date',
        'transaction_fee',
        'transaction_reference',
        'virtual_account_name',
        'virtual_account_no',
        'processed_at',
        'raw_payload',
        'status_note'
    ];

    protected $casts = [
        'transaction_date' => 'datetime',
        'processed_at' => 'datetime',
        'transaction_amount' => 'decimal:2',
        'transaction_fee' => 'decimal:2',
        'raw_payload' => 'array'
    ];

    /**
     * Get the tax bill associated with this payment notification
     */
    public function taxBill(): BelongsTo
    {
        return $this->belongsTo(TaxBill::class);
    }

    /**
     * Get the operator through the tax bill relationship
     */
    public function operator()
    {
        return $this->hasOneThrough(
            Operator::class,
            TaxBill::class,
            'id',
            'id',
            'tax_bill_id',
            'operator_id'
        );
    }

    /**
     * Scope for successful payments
     */
    public function scopeSuccessful($query)
    {
        return $query->whereIn('status', ['successful', 'success', 'completed', 'paid']);
    }

    /**
     * Scope for failed payments
     */
    public function scopeFailed($query)
    {
        return $query->whereIn('status', ['failed', 'error', 'declined']);
    }

    /**
     * Scope for pending payments
     */
    public function scopePending($query)
    {
        return $query->whereIn('status', ['pending', 'processing']);
    }

    /**
     * Get formatted transaction amount
     */
    public function getFormattedAmountAttribute()
    {
        return number_format($this->transaction_amount, 2);
    }

    /**
     * Get payment status badge color
     */
    public function getStatusColorAttribute()
    {
        $status = strtolower($this->status);
        
        switch ($status) {
            case 'successful':
            case 'success':
            case 'completed':
            case 'paid':
                return 'green';
            case 'failed':
            case 'error':
            case 'declined':
                return 'red';
            case 'pending':
            case 'processing':
                return 'yellow';
            default:
                return 'gray';
        }
    }

    /**
     * Check if payment was successful
     */
    public function isSuccessful()
    {
        return in_array(strtolower($this->status), ['successful', 'success', 'completed', 'paid']);
    }

    /**
     * Check if payment failed
     */
    public function isFailed()
    {
        return in_array(strtolower($this->status), ['failed', 'error', 'declined']);
    }

    /**
     * Check if payment is pending
     */
    public function isPending()
    {
        return in_array(strtolower($this->status), ['pending', 'processing']);
    }
}
