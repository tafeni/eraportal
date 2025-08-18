<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Taxpayer extends Model
{
    use HasFactory;

    protected $fillable = [
        'tax_id',
        'first_name',
        'middle_name',
        'last_name',
        'bvn',
        'nin',
        'type_of_game',
        'email',
        'gender',
        'marital_status',
        'business_sector',
        'is_public_servant',
        'occupation',
        'local_government',
        'preferred_tax_office',
        'lcda',
        'phone',
        'address',
        'date_of_birth',
        'status',
        'registration_date',
    ];

    /**
     * Get the transactions for the taxpayer.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    /**
     * Get the full name of the taxpayer.
     */
    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }
    
    /**
     * Get the operators that this taxpayer (punter) belongs to.
     */
    public function operators(): BelongsToMany
    {
        return $this->belongsToMany(Operator::class, 'operator_taxpayer')
            ->withTimestamps();
    }
}
