<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExternalPayment extends Model
{
    use HasFactory;

    protected $fillable = [
        'operator_id',
        'user_id',
        'bill_reference',
        'payment_gateway',
        'amount',
        'description',
        'status',
        'gateway_response',
        'payment_initiated_at',
        'payment_completed_at',
        'metadata',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'payment_initiated_at' => 'datetime',
        'payment_completed_at' => 'datetime',
        'metadata' => 'array',
    ];

    /**
     * Get the operator that owns this external payment.
     */
    public function operator(): BelongsTo
    {
        return $this->belongsTo(Operator::class);
    }

    /**
     * Get the user who initiated this external payment.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the payment gateway URL based on the selected gateway.
     */
    public function getGatewayUrl(): string
    {
        if ($this->payment_gateway === 'techpay') {
            return "https://test.techpay.ng/#/etax/make_payment/Webguid/{$this->bill_reference}";
        } elseif ($this->payment_gateway === 'etranzact') {
            return "https://app.credodemo.com/etranzact-lirs?ref={$this->bill_reference}&type=webguid";
        } elseif ($this->payment_gateway === 'upperlink') {
            return "https://ebs.upperlinkng.com/make-payment?ref={$this->bill_reference}";
        }

        return '#';
    }

    /**
     * Mark payment as processing.
     */
    public function markAsProcessing(): void
    {
        $this->update([
            'status' => 'processing',
            'payment_initiated_at' => now(),
        ]);
    }

    /**
     * Mark payment as completed.
     */
    public function markAsCompleted(string $gatewayResponse = null): void
    {
        $this->update([
            'status' => 'completed',
            'payment_completed_at' => now(),
            'gateway_response' => $gatewayResponse,
        ]);
    }

    /**
     * Mark payment as failed.
     */
    public function markAsFailed(string $gatewayResponse = null): void
    {
        $this->update([
            'status' => 'failed',
            'gateway_response' => $gatewayResponse,
        ]);
    }
}
