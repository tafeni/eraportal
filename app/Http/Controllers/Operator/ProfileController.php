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
        
        // Ensure user is an operator
        if (!$user->isOperator()) {
            abort(403, 'Access denied. Only operators can access this page.');
        }

        return Inertia::render('Operator/Profile/Show', [
            'user' => $user,
            'operator' => $user->operator
        ]);
    }

    /**
     * Show the form for editing the operator's profile.
     */
    public function edit()
    {
        $user = Auth::user();
        
        // Ensure user is an operator
        if (!$user->isOperator()) {
            abort(403, 'Access denied. Only operators can access this page.');
        }

        return Inertia::render('Operator/Profile/Edit', [
            'user' => $user,
            'operator' => $user->operator
        ]);
    }

    /**
     * Update the operator's profile information.
     */
    public function update(Request $request)
    {
        $user = Auth::user();
        
        // Ensure user is an operator
        if (!$user->isOperator()) {
            abort(403, 'Access denied. Only operators can access this page.');
        }
        
        $validationRules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            // Operator company details
            'company_name' => 'required|string|max:255',
            'license_number' => 'required|string|max:255|unique:operators,license_number,' . $user->operator->id,
            'company_email' => 'required|string|email|max:255|unique:operators,email,' . $user->operator->id,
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
        
        // Update operator data
        $operator = $user->operator;
        $operator->name = $validated['company_name'];
        $operator->license_number = $validated['license_number'];
        $operator->email = $validated['company_email'];
        $operator->contact_person = $validated['contact_person'];
        $operator->phone = $validated['phone'];
        $operator->address = $validated['address'];
        $operator->save();
        
        return redirect('/operator/profile')
            ->with('success', 'Profile updated successfully.');
    }
}
