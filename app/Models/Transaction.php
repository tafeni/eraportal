<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'operator_id',
        'taxpayer_id',
        'transaction_reference',
        'punter_full_name',
        'punter_bvn',
        'punter_nin',
        'punter_email',
        'punter_telephone',
        'punter_gender',
        'punter_contact_address',
        'bet_amount',
        'winning_amount',
        'tax_amount',
        'transaction_date',
        'status',
        'tax_bill_id',
        'wht_status',
        'wht_response',
        'wht_receipt_url',
        'wht_submitted_at',
    ];

    protected $casts = [
        'transaction_date' => 'datetime',
        'bet_amount' => 'decimal:2',
        'winning_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'wht_response' => 'array',
        'wht_submitted_at' => 'datetime',
    ];

    /**
     * Get the operator that owns the transaction.
     */
    public function operator(): BelongsTo
    {
        return $this->belongsTo(Operator::class);
    }

    /**
     * Get the taxpayer that owns the transaction.
     */
    public function taxpayer(): BelongsTo
    {
        return $this->belongsTo(Taxpayer::class);
    }

    /**
     * Get the tax bill that the transaction belongs to.
     */
    public function taxBill(): BelongsTo
    {
        return $this->belongsTo(TaxBill::class);
    }
}
