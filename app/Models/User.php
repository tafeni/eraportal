<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'role_id',
        'parent_id',
        'tenant_id',
        'active',
        'metadata',
        'last_login_at',
        'avatar',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'active' => 'boolean',
        'metadata' => 'array',
        'last_login_at' => 'datetime',
        'impersonation_started_at' => 'datetime',
    ];

    /**
     * Get the operator associated with this user.
     */
    public function operator()
    {
        return $this->hasOne(Operator::class);
    }

    /**
     * Check if user is an operator.
     */
    public function isOperator(): bool
    {
        return $this->role === 'operator';
    }

    /**
     * Check if user is admin.
     */
    public function isAdmin(): bool
    {
        return in_array($this->role, ['admin', 'manager']);
    }

    /**
     * Get the role associated with this user.
     */
    public function roleModel(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id');
    }

    /**
     * Get the parent user (who created this user).
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    /**
     * Get the children users (users created by this user).
     */
    public function children(): HasMany
    {
        return $this->hasMany(User::class, 'parent_id');
    }

    /**
     * Get the user who is impersonating this user.
     */
    public function impersonatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'impersonated_by');
    }

    /**
     * Get users this user is impersonating.
     */
    public function impersonating(): HasMany
    {
        return $this->hasMany(User::class, 'impersonated_by');
    }

    /**
     * Get menu items assigned to this user.
     */
    public function menuItems(): BelongsToMany
    {
        return $this->belongsToMany(MenuItem::class, 'user_menu_items')
                    ->withPivot('active')
                    ->withTimestamps()
                    ->wherePivot('active', true);
    }

    /**
     * Check if user has specific permission.
     */
    public function hasPermission(string $permission): bool
    {
        // Superadmin always has all permissions
        if ($this->isSuperAdmin()) {
            return true;
        }

        if ($this->roleModel && $this->roleModel->hasPermission($permission)) {
            return true;
        }

        // Check if user has direct permission through metadata
        $userPermissions = $this->metadata['permissions'] ?? [];
        return in_array($permission, $userPermissions);
    }

    /**
     * Check if user can manage another user.
     */
    public function canManage(User $user): bool
    {
        // Superadmin can manage everyone
        if ($this->isSuperAdmin()) {
            return true;
        }

        // Admin/Operator can manage themselves OR their own children (Staff)
        if ($this->isAdmin() || $this->isOperator()) {
            // Can manage themselves
            if ($user->id === $this->id) {
                return true;
            }
            // Can manage their own staff
            return $user->parent_id === $this->id && $user->isStaff();
        }

        return false;
    }

    /**
     * Check if user can impersonate another user.
     */
    public function canImpersonate(User $user): bool
    {
        return $this->canManage($user);
    }

    /**
     * Start impersonating another user.
     */
    public function startImpersonating(User $user): bool
    {
        if (!$this->canImpersonate($user)) {
            return false;
        }

        $user->update([
            'impersonated_by' => $this->id,
            'impersonation_started_at' => now(),
        ]);

        return true;
    }

    /**
     * Stop impersonating.
     */
    public function stopImpersonating(): void
    {
        $this->update([
            'impersonated_by' => null,
            'impersonation_started_at' => null,
        ]);
    }

    /**
     * Check if user is being impersonated.
     */
    public function isBeingImpersonated(): bool
    {
        return !is_null($this->impersonated_by);
    }


    /**
     * Role checking methods.
     */
    public function isSuperAdmin(): bool
    {
        return $this->role === 'superadmin' || ($this->roleModel && $this->roleModel->name === 'superadmin');
    }

    public function isStaff(): bool
    {
        return $this->role === 'staff' || ($this->roleModel && $this->roleModel->name === 'staff');
    }

    /**
     * Get user's accessible menu items.
     */
    public function getAccessibleMenuItems(string $category = null)
    {
        $query = $this->menuItems()
                     ->where('menu_items.active', true)
                     ->orderBy('menu_items.sort_order', 'asc')
                     ->orderBy('menu_items.display_name', 'asc');

        if ($category) {
            $query->where('menu_items.category', $category);
        }

        return $query->get()->filter(function ($menuItem) {
            return $menuItem->userHasAccess($this);
        });
    }

    /**
     * Assign menu items to user.
     */
    public function assignMenuItems(array $menuItemIds): void
    {
        $this->menuItems()->sync($menuItemIds);
    }

    /**
     * Update last login timestamp.
     */
    public function updateLastLogin(): void
    {
        $this->update(['last_login_at' => now()]);
    }

    /**
     * Get roles that this user can manage based on hierarchy.
     */
    public function getManageableRoles()
    {
        if ($this->isSuperAdmin()) {
            // Superadmin can manage all roles except other superadmins
            return Role::where('name', '!=', 'superadmin')->get();
        } elseif ($this->isAdmin()) {
            // Admin can manage admin and staff roles
            return Role::whereIn('name', ['admin', 'staff'])->get();
        } elseif ($this->isOperator()) {
            // Operator can manage operator and staff roles
            return Role::whereIn('name', ['operator', 'staff'])->get();
        }

        // Staff cannot manage any roles
        return collect();
    }
}
