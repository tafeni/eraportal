<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserManagementController extends Controller
{
    /**
     * Display a listing of users
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // Build query based on user role and permissions
        $query = User::with(['role', 'parent', 'menuItems']);
        
        // Apply role-based filtering
        if ($user->role === 'admin' || $user->role === 'operator') {
            // Admin/Operator can only see their own children (staff)
            $query->where('parent_id', $user->id);
        }
        // Superadmin can see all users (no additional filtering)
        
        // Apply search filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        
        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }
        
        if ($request->filled('status')) {
            $active = $request->status === 'active';
            $query->where('active', $active);
        }
        
        $users = $query->orderBy('created_at', 'desc')->paginate(10);
        
        // Determine what actions the current user can perform
        $canCreateUsers = $user->role === 'superadmin' || $user->role === 'admin' || $user->role === 'operator';
        $canEditUsers = $user->role === 'superadmin' || $user->role === 'admin' || $user->role === 'operator';
        $canDeleteUsers = $user->role === 'superadmin';
        
        // Determine manageable roles based on current user's role
        $manageableRoles = [];
        if ($user->role === 'superadmin') {
            $manageableRoles = ['admin', 'operator', 'staff'];
        } elseif ($user->role === 'admin' || $user->role === 'operator') {
            $manageableRoles = ['staff'];
        }
        
        return Inertia::render('Users/Index', [
            'users' => $users,
            'filters' => $request->only(['search', 'role', 'status']),
            'canCreateUsers' => $canCreateUsers,
            'canEditUsers' => $canEditUsers,
            'canDeleteUsers' => $canDeleteUsers,
            'manageableRoles' => $manageableRoles,
            'roles' => ['superadmin', 'admin', 'operator', 'staff']
        ]);
    }

    /**
     * Show the form for creating a new user
     */
    public function create()
    {
        // Simple test to see if controller is reached
        \Log::info('UserManagementController::create method called successfully!');
        
        $user = Auth::user();
        
        // Force all roles for now to test the frontend
        $availableRoles = ['superadmin', 'admin', 'operator', 'staff', 'user'];
        
        // Debug: Log available roles
        \Log::info('UserManagementController::create - Available roles: ' . json_encode($availableRoles));
        
        // Get available menu items for assignment
        $menuItems = MenuItem::all();
        
        // Debug: Log menu items count
        \Log::info('UserManagementController::create - Menu items count: ' . $menuItems->count());
        
        // FINAL DEBUG - Let's see exactly what we're passing
        \Log::info('UserManagementController::create - Final data being passed:', [
            'availableRoles' => $availableRoles,
            'menuItems_count' => $menuItems->count(),
            'user_id' => $user->id
        ]);

        return Inertia::render('Admin/Users/Create', [
            'availableRoles' => $availableRoles,
            'menuItems' => $menuItems,
            'auth' => [
                'user' => $user
            ]
        ]);
    }

    /**
     * Store a newly created user in storage
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'required|string|in:admin,operator,staff',
            'menu_items' => 'array'
        ]);
        
        // Create the new user
        $newUser = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'parent_id' => $user->id, // Set current user as parent
            'tenant_id' => $user->tenant_id,
            'active' => true
        ]);
        
        // Assign menu items if provided
        if ($request->has('menu_items')) {
            $newUser->menuItems()->sync($request->menu_items);
        }
        
        return redirect()->route('users.index')
            ->with('success', 'User created successfully.');
    }

    /**
     * Display the specified user
     */
    public function show(User $user)
    {
        $currentUser = Auth::user();
        
        // Check if current user can view this user
        if (!$currentUser->canManage($user) && $currentUser->id !== $user->id) {
            abort(403, 'Unauthorized to view this user.');
        }
        
        $user->load(['role', 'parent', 'menuItems', 'children']);
        
        return Inertia::render('Admin/Users/Show', [
            'user' => $user
        ]);
    }

    /**
     * Show the form for editing the specified user
     */
    public function edit(User $user)
    {
        $currentUser = Auth::user();
        
        // Check if current user can edit this user
        if (!$currentUser->canManage($user)) {
            abort(403, 'Unauthorized to edit this user.');
        }
        
        $user->load(['menuItems']);
        
        // Determine available roles based on current user's role
        $availableRoles = [];
        if ($currentUser->role === 'superadmin') {
            $availableRoles = ['admin', 'operator', 'staff'];
        } elseif ($currentUser->role === 'admin' || $currentUser->role === 'operator') {
            $availableRoles = ['staff'];
        }
        
        // Get available menu items for assignment
        $menuItems = MenuItem::all();
        
        return Inertia::render('Admin/Users/Edit', [
            'user' => $user,
            'availableRoles' => $availableRoles,
            'menuItems' => $menuItems
        ]);
    }

    /**
     * Update the specified user in storage
     */
    public function update(Request $request, User $user)
    {
        $currentUser = Auth::user();
        
        // Check if current user can update this user
        if (!$currentUser->canManage($user)) {
            abort(403, 'Unauthorized to update this user.');
        }
        
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8|confirmed',
            'role' => 'required|string|in:admin,operator,staff',
            'menu_items' => 'array'
        ]);
        
        // Update user data
        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
        ]);
        
        // Update password if provided
        if ($request->filled('password')) {
            $user->update(['password' => Hash::make($request->password)]);
        }
        
        // Update menu items if provided
        if ($request->has('menu_items')) {
            $user->menuItems()->sync($request->menu_items);
        }
        
        return redirect()->route('users.index')
            ->with('success', 'User updated successfully.');
    }

    /**
     * Remove the specified user from storage
     */
    public function destroy(User $user)
    {
        $currentUser = Auth::user();
        
        // Only superadmin can delete users
        if ($currentUser->role !== 'superadmin') {
            abort(403, 'Unauthorized to delete users.');
        }
        
        // Prevent deleting yourself
        if ($currentUser->id === $user->id) {
            return back()->with('error', 'You cannot delete yourself.');
        }
        
        $user->delete();
        
        return back()->with('success', 'User deleted successfully.');
    }

    /**
     * Toggle user status (active/inactive)
     */
    public function toggleStatus(User $user)
    {
        $currentUser = Auth::user();
        
        // Check if current user can manage this user
        if (!$currentUser->canManage($user)) {
            abort(403, 'Unauthorized to modify this user.');
        }
        
        // Prevent deactivating yourself
        if ($currentUser->id === $user->id) {
            return back()->with('error', 'You cannot deactivate yourself.');
        }
        
        $user->update(['active' => !$user->active]);
        
        $status = $user->active ? 'activated' : 'deactivated';
        
        return back()->with('success', "User {$status} successfully.");
    }
}
