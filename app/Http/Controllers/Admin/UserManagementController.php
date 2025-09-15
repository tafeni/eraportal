<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Role;
use App\Models\MenuItem;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UserManagementController extends Controller
{
    /**
     * Display a listing of users based on current user's role.
     */
    public function index(Request $request)
    {
        $currentUser = Auth::user();

        // Build query based on user role
        $query = User::with(['roleModel', 'parent', 'children']);

        if ($currentUser->isSuperAdmin()) {
            // Superadmin can see all users
            $query = $query->orderBy('created_at', 'desc');
        } elseif ($currentUser->isAdmin() || $currentUser->isOperator()) {
            // Admin/Operator can see their own staff and themselves
            $query = $query->where(function ($q) use ($currentUser) {
                $q->where('parent_id', $currentUser->id)
                  ->orWhere('id', $currentUser->id);
            })->orderBy('created_at', 'desc');
        } else {
            // Staff can't manage users
            abort(403, 'Access denied.');
        }

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('active')) {
            $query->where('active', $request->boolean('active'));
        }

        $users = $query->paginate(15)->withQueryString();

        // Get manageable roles for current user
        $manageableRoles = $currentUser->getManageableRoles()->pluck('name')->toArray();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'manageableRoles' => $manageableRoles,
            'filters' => $request->only(['search', 'role', 'active']),
            'canCreateUsers' => $currentUser->hasPermission('manage_all_users') ||
                              $currentUser->hasPermission('manage_own_staff'),
        ]);
    }

    /**
     * Show the form for creating a new user.
     */
    public function create()
    {
        $currentUser = Auth::user();

        // Check permissions - simplified for admin/operator users
        if (!$currentUser->isSuperAdmin() && !$currentUser->isAdmin() && !$currentUser->isOperator()) {
            abort(403, 'Access denied.');
        }

        // Superadmin, Admin, and Operator users can assign roles and menu items
        $availableRoles = [];
        $menuItems = collect();

        if ($currentUser->isSuperAdmin()) {
            // Get manageable roles for superadmin (dynamically from database)
            $manageableRoles = $currentUser->getManageableRoles();
            $availableRoles = $manageableRoles->pluck('name')->toArray();

            // Special handling for superadmin - include superadmin role since getManageableRoles excludes it
            if (!in_array('superadmin', $availableRoles)) {
                array_unshift($availableRoles, 'superadmin');
            }

            // Get menu items for assignment
            $menuItems = MenuItem::active()->ordered()->get();
        } elseif ($currentUser->isAdmin() || $currentUser->isOperator()) {
            // Admin and Operator can assign roles they can manage
            $manageableRoles = $currentUser->getManageableRoles();
            $availableRoles = $manageableRoles->pluck('name')->toArray();

            // Get only menu items assigned to the current user (not all menu items)
            $menuItems = $currentUser->menuItems()->where('menu_items.active', true)->orderBy('menu_items.sort_order', 'asc')->get();
        }

        \Log::info('Admin/UserManagementController::create - Superadmin-only role logic:', [
            'user_id' => $currentUser->id,
            'user_role' => $currentUser->role,
            'is_superadmin' => $currentUser->isSuperAdmin(),
            'availableRoles' => $availableRoles,
            'menuItems_count' => $menuItems->count(),
            'role_assignment_allowed' => $currentUser->isSuperAdmin()
        ]);

        return Inertia::render('Admin/Users/Create', [
            'auth' => ['user' => $currentUser],
            'availableRoles' => $availableRoles,
            'menuItems' => $menuItems,
            'canAssignRoles' => $currentUser->isSuperAdmin() || $currentUser->isAdmin() || $currentUser->isOperator(),
        ]);
    }

    /**
     * Store a newly created user in storage.
     */
    public function store(Request $request)
    {
        $currentUser = Auth::user();

        // Check permissions - simplified for admin/operator users
        if (!$currentUser->isSuperAdmin() && !$currentUser->isAdmin() && !$currentUser->isOperator()) {
            abort(403, 'Access denied.');
        }

        // Get manageable roles for validation
        $manageableRoles = $currentUser->getManageableRoles();
        $manageableRoleNames = $manageableRoles->pluck('name')->toArray();
        $manageableRoleIds = $manageableRoles->pluck('id')->toArray();

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|string|in:' . implode(',', $manageableRoleNames), // Accept role name from frontend
            'menu_items' => 'array',
            'menu_items.*' => 'exists:menu_items,id',
            'active' => 'boolean',
        ]);

        // Get role from role name (not role_id)
        $role = Role::where('name', $request->role)->firstOrFail();

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $role->name,
            'role_id' => $role->id,
            'parent_id' => $currentUser->id,
            'active' => $request->boolean('active', true),
            'email_verified_at' => now(),
            'metadata' => [
                'created_by' => $currentUser->name,
                'created_by_id' => $currentUser->id,
                'permissions' => $role->permissions ?? [],
            ]
        ]);

        \Log::info('User creation process:', [
            'current_user_id' => $currentUser->id,
            'current_user_role' => $currentUser->role,
            'new_user_id' => $user->id,
            'new_user_email' => $user->email,
            'new_user_role' => $user->role,
            'menu_items_provided' => $request->filled('menu_items'),
            'menu_items_count' => $request->filled('menu_items') ? count($request->menu_items) : 0
        ]);

        // Assign menu items if provided
        if ($request->filled('menu_items')) {
            $user->assignMenuItems($request->menu_items);
            \Log::info('Menu items assigned to new user:', [
                'user_id' => $user->id,
                'menu_items' => $request->menu_items
            ]);
        } else {
            // Assign default menu items based on role
            $defaultMenuItems = MenuItem::where('category', $role->name)
                                      ->where('active', true)
                                      ->pluck('id')
                                      ->toArray();
            $user->assignMenuItems($defaultMenuItems);
            \Log::info('Default menu items assigned to new user:', [
                'user_id' => $user->id,
                'role' => $role->name,
                'default_menu_items' => $defaultMenuItems
            ]);
        }

        return redirect()->route('admin.users.index')
                        ->with('success', 'User created successfully.');
    }

    /**
     * Display the specified user.
     */
    public function show(User $user)
    {
        $currentUser = Auth::user();

        if (!$currentUser->canManage($user) && $user->id !== $currentUser->id) {
            abort(403, 'Access denied.');
        }

        $user->load(['roleModel', 'parent', 'children', 'menuItems']);

        return Inertia::render('Admin/Users/Show', [
            'user' => $user,
            'canEdit' => $currentUser->canManage($user),
            'canImpersonate' => $currentUser->canImpersonate($user),
        ]);
    }

    /**
     * Show the form for editing the specified user.
     */
    public function edit(User $user)
    {
        $currentUser = Auth::user();

        // Check permissions - simplified for admin users
        if (!$currentUser->isSuperAdmin() && !$currentUser->isAdmin() && !$currentUser->isOperator()) {
            abort(403, 'Access denied.');
        }

        if (!$currentUser->canManage($user)) {
            abort(403, 'Access denied.');
        }

        // Superadmin, Admin, and Operator users can assign roles and menu items
        $availableRoles = [];
        $menuItems = collect();
        $userMenuIds = [];

        // Load user relationships
        $user->load(['roleModel', 'parent', 'children', 'menuItems']);

        if ($currentUser->isSuperAdmin()) {
            // Get manageable roles for superadmin (dynamically from database)
            $manageableRoles = $currentUser->getManageableRoles();
            $availableRoles = $manageableRoles->pluck('name')->toArray();

            // Special handling for superadmin - include superadmin role since getManageableRoles excludes it
            if (!in_array('superadmin', $availableRoles)) {
                array_unshift($availableRoles, 'superadmin');
            }

            // Get menu items for assignment
            $menuItems = MenuItem::active()->ordered()->get();
            $userMenuIds = $user->menuItems->pluck('id')->toArray();
        } elseif ($currentUser->isAdmin() || $currentUser->isOperator()) {
            // Admin and Operator can assign roles they can manage
            $manageableRoles = $currentUser->getManageableRoles();
            $availableRoles = $manageableRoles->pluck('name')->toArray();

            // Get only menu items assigned to the current user (not all menu items)
            $menuItems = $currentUser->menuItems()->where('menu_items.active', true)->orderBy('menu_items.sort_order', 'asc')->get();
            $userMenuIds = $user->menuItems->pluck('id')->toArray();
        }

        \Log::info('Admin/UserManagementController::edit - Role assignment logic:', [
            'current_user_id' => $currentUser->id,
            'current_user_role' => $currentUser->role,
            'editing_user_id' => $user->id,
            'editing_user_role' => $user->role,
            'is_superadmin' => $currentUser->isSuperAdmin(),
            'is_admin' => $currentUser->isAdmin(),
            'is_operator' => $currentUser->isOperator(),
            'availableRoles' => $availableRoles,
            'menuItems_count' => $menuItems->count(),
            'user_assigned_menus' => count($userMenuIds),
            'role_assignment_allowed' => $currentUser->isSuperAdmin() || $currentUser->isAdmin() || $currentUser->isOperator()
        ]);

        return Inertia::render('Admin/Users/Edit', [
            'auth' => ['user' => $currentUser],
            'user' => $user,
            'availableRoles' => $availableRoles,
            'menuItems' => $menuItems,
            'userMenuIds' => $userMenuIds,
            'canAssignRoles' => $currentUser->isSuperAdmin() || $currentUser->isAdmin() || $currentUser->isOperator(),
        ]);
    }

    /**
     * Update the specified user in storage.
     */
    public function update(Request $request, User $user)
    {
        $currentUser = Auth::user();

        \Log::info('Admin/UserManagementController::update called (superadmin-only restrictions):', [
            'current_user_id' => $currentUser->id,
            'current_user_role' => $currentUser->role,
            'is_superadmin' => $currentUser->isSuperAdmin(),
            'updating_user_id' => $user->id,
            'updating_user_email' => $user->email,
            'can_assign_roles' => $currentUser->isSuperAdmin(),
            'has_role_data' => $request->has('role') || $request->has('role_id'),
            'has_menu_items' => $request->has('menu_items')
        ]);

        if (!$currentUser->canManage($user)) {
            abort(403, 'Access denied.');
        }

        // Superadmin, Admin, and Operator users can assign roles and menu items
        if (!$currentUser->isSuperAdmin() && !$currentUser->isAdmin() && !$currentUser->isOperator()) {
            // Staff users cannot change roles or menu items
            // Remove role and menu_items from request to prevent changes
            $request->request->remove('role');
            $request->request->remove('role_id');
            $request->request->remove('menu_items');
        }

        $manageableRoleNames = [];
        $manageableRoleIds = [];

        if ($currentUser->isSuperAdmin()) {
            $manageableRoleNames = ['superadmin', 'admin', 'operator', 'staff'];
            $manageableRoleIds = Role::whereIn('name', $manageableRoleNames)->pluck('id')->toArray();
        } elseif ($currentUser->isAdmin()) {
            $manageableRoleNames = ['admin', 'staff'];
            $manageableRoleIds = Role::whereIn('name', $manageableRoleNames)->pluck('id')->toArray();
        } elseif ($currentUser->isOperator()) {
            $manageableRoleNames = ['operator', 'staff'];
            $manageableRoleIds = Role::whereIn('name', $manageableRoleNames)->pluck('id')->toArray();
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8|confirmed',
            'role' => 'nullable|string', // Allow role name from frontend
            'role_id' => 'nullable|integer', // Allow role_id from frontend
            'menu_items' => 'array',
            'menu_items.*' => 'exists:menu_items,id',
            'active' => 'boolean',
        ]);

        // Validate that the role is manageable (superadmin, admin, and operator can change roles)
        if ($request->has('role') || $request->has('role_id')) {
            if (!$currentUser->isSuperAdmin() && !$currentUser->isAdmin() && !$currentUser->isOperator()) {
                throw ValidationException::withMessages([
                    'role' => 'Only superadmin, admin, and operator users can assign roles.'
                ]);
            }

            if ($request->has('role')) {
                $roleName = $request->get('role');
                if (!in_array($roleName, $manageableRoleNames)) {
                    throw ValidationException::withMessages([
                        'role' => 'The selected role is invalid or not manageable by your role.'
                    ]);
                }
            } elseif ($request->has('role_id')) {
                if (!in_array($request->get('role_id'), $manageableRoleIds)) {
                    throw ValidationException::withMessages([
                        'role_id' => 'The selected role is invalid or not manageable by your role.'
                    ]);
                }
            }
        }

        $updateData = [
            'name' => $request->name,
            'email' => $request->email,
            'active' => $request->boolean('active', true),
        ];

        // Update role if superadmin, admin, or operator is making the change
        if (($currentUser->isSuperAdmin() || $currentUser->isAdmin() || $currentUser->isOperator()) &&
            ($request->has('role_id') || $request->has('role'))) {
            // Get role from either role_id or role name
            if ($request->has('role_id')) {
                $role = Role::findOrFail($request->role_id);
            } else {
                $role = Role::where('name', $request->get('role'))->firstOrFail();
            }

            $updateData['role'] = $role->name;
            $updateData['role_id'] = $role->id;
        }

        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $user->update($updateData);

        // Update menu items if superadmin, admin, or operator is making the change
        if (($currentUser->isSuperAdmin() || $currentUser->isAdmin() || $currentUser->isOperator()) &&
            $request->has('menu_items')) {
            $menuItemsToAssign = $request->get('menu_items', []);

            \Log::info('Menu items assignment process:', [
                'user_id' => $user->id,
                'user_email' => $user->email,
                'current_user_id' => $currentUser->id,
                'current_user_role' => $currentUser->role,
                'is_superadmin' => $currentUser->isSuperAdmin(),
                'is_admin' => $currentUser->isAdmin(),
                'is_operator' => $currentUser->isOperator(),
                'menu_items_to_assign' => $menuItemsToAssign,
                'menu_items_count' => count($menuItemsToAssign),
                'before_assignment_count' => $user->menuItems()->count()
            ]);

            $user->assignMenuItems($menuItemsToAssign);

            \Log::info('After menu items assignment:', [
                'user_id' => $user->id,
                'after_assignment_count' => $user->fresh()->menuItems()->count(),
                'assigned_menu_ids' => $user->fresh()->menuItems()->pluck('menu_items.id')->toArray()
            ]);
        } elseif (!$currentUser->isSuperAdmin() && $request->has('menu_items')) {
            \Log::warning('Non-superadmin user attempted to assign menu items:', [
                'current_user_id' => $currentUser->id,
                'current_user_role' => $currentUser->role,
                'target_user_id' => $user->id
            ]);
        }

        return redirect()->route('admin.users.index')
                        ->with('success', 'User updated successfully.');
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(User $user)
    {
        $currentUser = Auth::user();

        if (!$currentUser->canManage($user)) {
            abort(403, 'Access denied.');
        }

        // Prevent deletion of superadmin users
        if ($user->isSuperAdmin()) {
            return back()->with('error', 'Cannot delete superadmin users.');
        }

        // Prevent self-deletion
        if ($user->id === $currentUser->id) {
            return back()->with('error', 'Cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
                        ->with('success', 'User deleted successfully.');
    }

    /**
     * Toggle user active status.
     */
    public function toggleStatus(User $user)
    {
        $currentUser = Auth::user();

        if (!$currentUser->canManage($user)) {
            abort(403, 'Access denied.');
        }

        $user->update(['active' => !$user->active]);

        $status = $user->active ? 'activated' : 'deactivated';

        return back()->with('success', "User {$status} successfully.");
    }
}
