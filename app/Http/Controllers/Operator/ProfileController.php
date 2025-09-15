<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class ProfileController extends Controller
{
    /**
     * Display the operator's profile.
     */
    public function show()
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this page.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        return Inertia::render('Operator/Profile/Show', [
            'user' => $user,
            'operator' => $operator
        ]);
    }

    /**
     * Show the form for editing the operator's profile.
     */
    public function edit()
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this page.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        return Inertia::render('Operator/Profile/Edit', [
            'user' => $user,
            'operator' => $operator
        ]);
    }

    /**
     * Update the operator's profile information.
     */
    public function update(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this page.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        $validationRules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            // Operator company details
            'company_name' => 'required|string|max:255',
            'rc_number' => 'required|string|max:255|unique:operators,rc_number,' . $operator->id,
            'company_email' => 'required|string|email|max:255|unique:operators,email,' . $operator->id,
            'contact_person' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:1000',
        ];
        
        // Only validate password if it's provided
        if ($request->filled('password')) {
            $validationRules['password'] = ['required', 'confirmed', Rules\Password::defaults()];
        }
        
        $validated = $request->validate($validationRules);
        
        // Update user data
        $user->name = $validated['name'];
        $user->email = $validated['email'];
        
        // Only update password if provided
        if ($request->filled('password')) {
            $user->password = Hash::make($validated['password']);
        }
        
        $user->save();
        
        // Update operator data (use the operator record we determined above)
        $operator->CoyRemitterName = $validated['company_name'];
        $operator->rc_number = $validated['rc_number'];
        $operator->email = $validated['company_email'];
        $operator->contact_person = $validated['contact_person'];
        $operator->phone = $validated['phone'];
        $operator->address = $validated['address'];
        $operator->save();
        
        return redirect('/operator/profile')
            ->with('success', 'Profile updated successfully.');
    }
}
