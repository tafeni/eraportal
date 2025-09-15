<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\User;

class CustomLoginController extends Controller
{
    /**
     * Handle a login request to the application.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Http\JsonResponse
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        // First, check if user exists
        $user = User::where('email', $request->email)->first();

        if (!$user) {
            // User doesn't exist - use generic message for security
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our records.'],
            ]);
        }

        // Check if password is correct
        if (!Hash::check($request->password, $user->password)) {
            // Wrong password - use generic message for security
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our records.'],
            ]);
        }

        // Password is correct, now check if user is active
        if (!$user->active) {
            // Log the deactivated user login attempt
            \Log::warning('Login attempt by deactivated user', [
                'user_id' => $user->id,
                'email' => $user->email,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'timestamp' => now()
            ]);

            // Provide specific error message for deactivated account
            throw ValidationException::withMessages([
                'email' => ['Your account has been deactivated. Please contact an administrator for assistance.'],
            ]);
        }

        // All checks passed - log the user in
        Auth::login($user, $request->boolean('remember'));

        $request->session()->regenerate();

        // Log successful login
        \Log::info('User logged in successfully', [
            'user_id' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'timestamp' => now()
        ]);

        // Redirect based on user role and parent relationship
        if ($user->role === 'operator') {
            return redirect()->intended('/operator/dashboard');
        } elseif ($user->role === 'staff') {
            // Load parent relationship to determine correct dashboard
            $user->load('parent');
            
            // If staff user has operator parent, redirect to operator dashboard
            if ($user->parent && $user->parent->role === 'operator') {
                return redirect()->intended('/operator/dashboard');
            } else {
                // Admin staff or staff without parent go to admin dashboard
                return redirect()->intended('/dashboard');
            }
        } else {
            return redirect()->intended('/dashboard');
        }
    }

    /**
     * Log the user out of the application.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function logout(Request $request)
    {
        $user = Auth::user();
        
        if ($user) {
            \Log::info('User logged out', [
                'user_id' => $user->id,
                'email' => $user->email,
                'ip_address' => $request->ip(),
                'timestamp' => now()
            ]);
        }

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
