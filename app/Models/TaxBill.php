<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class TaxBill extends Model
{
    use HasFactory;

    protected $fillable = [
        'operator_id',
        'bill_reference',
        'period_start',
        'period_end',
        'total_amount',
        'status',
        'due_date',
        'payment_date',
        'payment_reference',
        'agency_code_id',
        'revenue_code_id',
        'web_guid',
        'web_guid_response',
        'paid_at',
        'payment_amount',
        'payment_method',
        'payment_channel',
        'payment_failure_reason',
        'last_payment_attempt',
    ];

    protected $casts = [
        'period_start' => 'date',
        'period_end' => 'date',
        'due_date' => 'date',
        'payment_date' => 'date',
        'paid_at' => 'datetime',
        'last_payment_attempt' => 'datetime',
        'total_amount' => 'decimal:2',
        'payment_amount' => 'decimal:2',
        'payment_reference' => 'json',
        'web_guid_response' => 'json',
    ];

    /**
     * Get the operator that owns the tax bill.
     */
    public function operator(): BelongsTo
    {
        return $this->belongsTo(Operator::class);
    }

    /**
     * Get the transactions for the tax bill.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the taxpayer associated with the tax bill.
     */
    public function taxpayer(): BelongsTo
    {
        return $this->belongsTo(Taxpayer::class);
    }

    /**
     * Get the agency code associated with the tax bill.
     */
    public function agencyCode(): BelongsTo
    {
        return $this->belongsTo(AgencyCode::class);
    }

    /**
     * Get the revenue code associated with the tax bill.
     */
    public function revenueCode(): BelongsTo
    {
        return $this->belongsTo(RevenueCode::class);
    }

    /**
     * Get the payment notifications for this tax bill.
     */
    public function paymentNotifications(): HasMany
    {
        return $this->hasMany(PaymentNotification::class);
    }

    /**
     * Get the latest payment notification for this tax bill.
     */
    public function latestPaymentNotification(): HasOne
    {
        return $this->hasOne(PaymentNotification::class)->latestOfMany();
    }

    /**
     * Check if the tax bill has been paid.
     */
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    /**
     * Check if the tax bill is overdue.
     */
    public function isOverdue(): bool
    {
        return $this->due_date && $this->due_date->isPast() && !$this->isPaid();
    }

    /**
     * Get the formatted total amount.
     */
    public function getFormattedAmountAttribute(): string
    {
        return number_format($this->total_amount, 2);
    }
}
