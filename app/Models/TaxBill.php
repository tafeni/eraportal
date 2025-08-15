<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
    ];

    protected $casts = [
        'period_start' => 'date',
        'period_end' => 'date',
        'due_date' => 'date',
        'payment_date' => 'date',
        'total_amount' => 'decimal:2',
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
}
