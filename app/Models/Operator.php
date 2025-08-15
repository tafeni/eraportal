<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Operator extends Model
{
    use HasFactory;

    protected $fillable = [
        'CoyRemitterName',
        'name',
        'rc_number',
        'address',
        'contact_person',
        'email',
        'phone',
        'status',
        'registration_date',
        'user_id',
    ];

    /**
     * Get the transactions for the operator.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the tax bills for the operator.
     */
    public function taxBills(): HasMany
    {
        return $this->hasMany(TaxBill::class);
    }
    
    /**
     * Get the taxpayers (punters) that belong to this operator.
     */
    public function taxpayers(): BelongsToMany
    {
        return $this->belongsToMany(Taxpayer::class, 'operator_taxpayer')
            ->withTimestamps();
    }
    
    /**
     * Get the users associated with this operator.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Get the user associated with this operator.
     */
    public function user(): HasOne
    {
        return $this->hasOne(User::class);
    }
}
