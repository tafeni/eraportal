<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'display_name',
        'description',
        'hierarchy_level',
        'permissions',
        'active',
    ];

    protected $casts = [
        'permissions' => 'array',
        'active' => 'boolean',
    ];

    /**
     * Get users with this role
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Check if this role can manage another role
     */
    public function canManage(Role $role): bool
    {
        return $this->hierarchy_level < $role->hierarchy_level;
    }

    /**
     * Get roles that this role can manage
     */
    public function managableRoles()
    {
        return static::where('hierarchy_level', '>', $this->hierarchy_level)
                    ->where('active', true)
                    ->orderBy('hierarchy_level')
                    ->get();
    }

    /**
     * Check if role has specific permission
     */
    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->permissions ?? []);
    }

    /**
     * Scope for active roles
     */
    public function scopeActive($query)
    {
        return $query->where('active', true);
    }

    /**
     * Get role by name
     */
    public static function findByName(string $name): ?Role
    {
        return static::where('name', $name)->first();
    }
}
