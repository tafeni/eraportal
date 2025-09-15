<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class MenuItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'display_name',
        'icon',
        'route',
        'url',
        'category',
        'sort_order',
        'active',
        'required_permissions',
    ];

    protected $casts = [
        'required_permissions' => 'array',
        'active' => 'boolean',
    ];

    /**
     * Get users who have access to this menu item
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_menu_items')
                    ->withPivot('active')
                    ->withTimestamps();
    }

    /**
     * Get the URL for this menu item
     */
    public function getUrlAttribute($value): string
    {
        if ($value) {
            return $value;
        }
        
        if ($this->route) {
            return route($this->route);
        }
        
        return '#';
    }

    /**
     * Check if user has required permissions for this menu item
     */
    public function userHasAccess(User $user): bool
    {
        if (empty($this->required_permissions)) {
            return true;
        }

        foreach ($this->required_permissions as $permission) {
            if (!$user->hasPermission($permission)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Scope for active menu items
     */
    public function scopeActive($query)
    {
        return $query->where('active', true);
    }

    /**
     * Scope for menu items by category
     */
    public function scopeByCategory($query, string $category)
    {
        return $query->where('category', $category);
    }

    /**
     * Scope for ordered menu items
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('display_name');
    }
}
