<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgencyCode extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'description',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Scope to get only active agency codes
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Get all active agency codes for dropdown
     */
    public static function getActiveOptions()
    {
        return self::active()->orderBy('code')->get(['id', 'code', 'description']);
    }
}
