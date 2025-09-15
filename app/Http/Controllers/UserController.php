<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Operator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * Display a listing of the users.
     */
    public function index()
    {
        return Inertia::render('Users/Index', [
            'title' => 'User Management',
            'users' => User::all()
        ]);
    }

    /**
     * Show the form for creating a new user.
     */
    public function create()
    {
        return Inertia::render('Users/Create', [
            'title' => 'Create User',
            'auth' => [
                'user' => auth()->user()
            ]
        ]);
    }

    /**
     * Store a newly created user in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|string|in:admin,manager,user,operator',
            'active' => 'required|boolean',
            // Operator fields (required when role is operator)
            'company_name' => 'required_if:role,operator|string|max:255',
            'rc_number' => 'required_if:role,operator|string|max:50|unique:operators,rc_number',
            'company_email' => 'required_if:role,operator|string|email|max:255',
            'contact_person' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);

        // Create user
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'active' => $validated['active'],
        ]);

        // If role is operator, create a new operator record
        if ($validated['role'] === 'operator') {
            $operator = Operator::create([
                'CoyRemitterName' => $validated['company_name'], 
                'name' => $validated['company_name'],
                'rc_number' => $validated['rc_number'],
                'email' => $validated['company_email'],
                'contact_person' => $validated['contact_person'] ?? $validated['name'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => 'active',
                'registration_date' => now(),
                'user_id' => $user->id, 
            ]);
        }

        return redirect()->route('users.index')
            ->with('success', 'User created successfully.');
    }

    /**
     * Display the specified user.
     */
    public function show(string $id)
    {
        $user = User::findOrFail($id);
        $operatorData = null;
        
        if ($user->isOperator() && $user->operator) {
            $operatorData = $user->operator;
        }
        
        return Inertia::render('Users/Show', [
            'title' => 'User Details',
            'user' => $user,
            'operatorData' => $operatorData
        ]);
    }

    /**
     * Show the form for editing the specified user.
     */
    public function edit(string $id)
    {
        $user = User::findOrFail($id);
        $operatorData = null;
        
        // If user is an operator, get operator data
        if ($user->isOperator() && $user->operator) {
            $operatorData = $user->operator;
        }
        
        return Inertia::render('Users/Edit', [
            'title' => 'Edit User',
            'user' => $user,
            'operatorData' => $operatorData
        ]);
    }

    /**
     * Update the specified user in storage.
     */
    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);
        
        // Base validation rules
        $validationRules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $id,
            'role' => 'required|string|in:admin,manager,user,operator',
            'active' => 'required|boolean',
        ];
        
        // Add operator validation rules if role is operator
        if ($request->input('role') === 'operator') {
            $validationRules['company_name'] = 'required|string|max:255';
            $validationRules['rc_number'] = 'required|string|max:50';
            
            // Only validate uniqueness if license number changed or new operator
            if (!$user->isOperator() || 
                ($user->isOperator() && $user->operator && $user->operator->rc_number !== $request->input('rc_number'))) {
                $validationRules['rc_number'] .= '|unique:operators,rc_number';
            }
            
            $validationRules['company_email'] = 'required|string|email|max:255';
            $validationRules['contact_person'] = 'nullable|string|max:255';
            $validationRules['phone'] = 'nullable|string|max:20';
            $validationRules['address'] = 'nullable|string';
        }
        
        // Only validate password if it's provided
        if ($request->filled('password')) {
            $validationRules['password'] = ['required', 'confirmed', Rules\Password::defaults()];
        }
        
        $validated = $request->validate($validationRules);
        
        // Update user data
        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->role = $validated['role'];
        $user->active = $validated['active'];
        
        // Only update password if provided
        if ($request->filled('password')) {
            $user->password = Hash::make($validated['password']);
        }
        
        // Handle operator data
        if ($validated['role'] === 'operator') {
            // If user is already an operator, update operator record
            if ($user->isOperator() && $user->operator) {
                $user->operator->update([
                    'CoyRemitterName' => $validated['company_name'], 
                    'name' => $validated['company_name'],
                    'rc_number' => $validated['rc_number'],
                    'email' => $validated['company_email'],
                    'contact_person' => $validated['contact_person'] ?? $validated['name'],
                    'phone' => $validated['phone'] ?? null,
                    'address' => $validated['address'] ?? null,
                ]);
            } else {
                // Create new operator record
                $operator = Operator::create([
                    'CoyRemitterName' => $validated['company_name'], 
                    'name' => $validated['company_name'],
                    'rc_number' => $validated['rc_number'],
                    'email' => $validated['company_email'],
                    'contact_person' => $validated['contact_person'] ?? $validated['name'],
                    'phone' => $validated['phone'] ?? null,
                    'address' => $validated['address'] ?? null,
                    'status' => 'active',
                    'registration_date' => now(),
                    'user_id' => $user->id, 
                ]);
            }
        } else if ($user->isOperator() && $user->operator) {
            // If user was an operator but role changed, remove operator association
            $user->operator->delete();
        }
        
        $user->save();
        
        return redirect()->route('users.index')
            ->with('success', 'User updated successfully.');
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(string $id)
    {
        $user = User::findOrFail($id);
        
        // If user is an operator, delete associated operator record
        if ($user->isOperator() && $user->operator) {
            $user->operator->delete();
        }
        
        // Delete the user
        $user->delete();
        
        return redirect()->route('users.index')
            ->with('success', 'User deleted successfully.');
    }
}
