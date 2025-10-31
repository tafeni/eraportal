<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Operator;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class RegisterController extends Controller
{
    /**
     * Display the registration form.
     *
     * @return \Inertia\Response
     */
    public function showRegistrationForm()
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle a registration request for the application.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function register(Request $request)
    {
        // Validate all registration fields
        $validated = $request->validate([
            // User fields
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Password::min(8)],
            
            // Operator fields
            'company_name' => ['required', 'string', 'max:255'],
            'rc_number' => ['required', 'string', 'max:255', 'unique:operators'],
            'company_email' => ['required', 'string', 'email', 'max:255', 'unique:operators,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:500'],
            'contact_person' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            DB::beginTransaction();

            // Get the operator role
            $operatorRole = Role::where('name', 'operator')->first();
            
            if (!$operatorRole) {
                // If roles table doesn't exist or is empty, we'll just use string-based role
                Log::warning('Operator role not found in roles table, using string-based role');
            }

            // Create the user record with operator role
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'operator',
                'role_id' => $operatorRole ? $operatorRole->id : null,
                'active' => true,
                'parent_id' => null, // Registered operators have no parent
            ]);

            // Create the operator record
            $operator = Operator::create([
                'user_id' => $user->id,
                'CoyRemitterName' => $validated['company_name'],
                'rc_number' => $validated['rc_number'],
                'email' => $validated['company_email'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'contact_person' => $validated['contact_person'] ?? $validated['name'],
                'status' => 'active',
                'registration_date' => now()->toDateString(),
            ]);

            DB::commit();

            // Log successful registration
            Log::info('New operator registered successfully', [
                'user_id' => $user->id,
                'email' => $user->email,
                'operator_id' => $operator->id,
                'company_name' => $operator->CoyRemitterName,
                'rc_number' => $operator->rc_number,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'timestamp' => now()
            ]);

            // Log the user in automatically
            Auth::login($user);

            $request->session()->regenerate();

            // Redirect to operator dashboard
            return redirect()->route('operator.dashboard')->with('success', 'Registration successful! Welcome to Gaming Tax Pro.');

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Registration failed', [
                'email' => $validated['email'] ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'ip_address' => $request->ip(),
                'timestamp' => now()
            ]);

            return back()->withErrors([
                'email' => 'Registration failed. Please try again or contact support.'
            ])->withInput($request->except('password', 'password_confirmation'));
        }
    }
}
