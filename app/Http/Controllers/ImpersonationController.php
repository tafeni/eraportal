<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use Inertia\Inertia;

class ImpersonationController extends Controller
{
    /**
     * Start impersonating a user.
     */
    public function start(Request $request, User $user)
    {
        $currentUser = Auth::user();
        
        // Check if current user can impersonate the target user
        if (!$currentUser->canImpersonate($user)) {
            return back()->with('error', 'You do not have permission to impersonate this user.');
        }

        // Check if user is already being impersonated
        if ($user->isBeingImpersonated()) {
            return back()->with('error', 'This user is already being impersonated by someone else.');
        }

        // Store original user ID in session before impersonation
        Session::put('impersonator_id', $currentUser->id);
        Session::put('impersonation_started_at', now());

        // Start impersonation
        if ($currentUser->startImpersonating($user)) {
            // Log in as the impersonated user
            Auth::login($user);
            
            // Add success message
            Session::flash('impersonation_notice', [
                'message' => "You are now impersonating {$user->name}",
                'impersonated_user' => $user->name,
                'impersonator' => $currentUser->name,
                'started_at' => now()->format('Y-m-d H:i:s')
            ]);

            // Redirect to dashboard or appropriate page
            return redirect()->route('dashboard')->with('success', "Now impersonating {$user->name}");
        }

        return back()->with('error', 'Failed to start impersonation.');
    }

    /**
     * Stop impersonating and return to original user.
     */
    public function stop(Request $request)
    {
        $currentUser = Auth::user();
        $impersonatorId = Session::get('impersonator_id');

        if (!$impersonatorId || !$currentUser->isBeingImpersonated()) {
            return back()->with('error', 'No active impersonation session found.');
        }

        // Get the original impersonator
        $impersonator = User::find($impersonatorId);
        
        if (!$impersonator) {
            return back()->with('error', 'Original user not found.');
        }

        // Stop impersonation
        $impersonatedUserName = $currentUser->name;
        $currentUser->stopImpersonation();

        // Clear session data
        Session::forget(['impersonator_id', 'impersonation_started_at']);
        Session::forget('impersonation_notice');

        // Log back in as the original user
        Auth::login($impersonator);

        return redirect()->route('dashboard')
                        ->with('success', "Stopped impersonating {$impersonatedUserName}");
    }

    /**
     * Get current impersonation status.
     */
    public function status(Request $request)
    {
        $currentUser = Auth::user();
        $impersonatorId = Session::get('impersonator_id');

        $status = [
            'is_impersonating' => (bool) $impersonatorId,
            'impersonated_user' => null,
            'impersonator' => null,
            'started_at' => null,
        ];

        if ($impersonatorId && $currentUser->isBeingImpersonated()) {
            $impersonator = User::find($impersonatorId);
            
            $status['impersonated_user'] = [
                'id' => $currentUser->id,
                'name' => $currentUser->name,
                'email' => $currentUser->email,
                'role' => $currentUser->role,
            ];

            if ($impersonator) {
                $status['impersonator'] = [
                    'id' => $impersonator->id,
                    'name' => $impersonator->name,
                    'email' => $impersonator->email,
                    'role' => $impersonator->role,
                ];
            }

            $status['started_at'] = Session::get('impersonation_started_at');
        }

        return response()->json($status);
    }

    /**
     * Get list of users that current user can impersonate.
     */
    public function available(Request $request)
    {
        $currentUser = Auth::user();
        
        $query = User::with('roleModel');

        if ($currentUser->isSuperAdmin()) {
            // Superadmin can impersonate all users except other superadmins
            $query->where('role', '!=', 'superadmin')
                  ->where('id', '!=', $currentUser->id);
        } elseif ($currentUser->isAdmin() || $currentUser->isOperator()) {
            // Admin/Operator can only impersonate their own staff
            $query->where('parent_id', $currentUser->id)
                  ->where('role', 'staff');
        } else {
            // Staff cannot impersonate anyone
            $query->whereRaw('1 = 0'); // Return empty result
        }

        // Filter out users that are already being impersonated
        $query->whereNull('impersonated_by');

        // Apply search filter if provided
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('name')
                      ->paginate(15)
                      ->withQueryString();

        return Inertia::render('Admin/Impersonation/Available', [
            'users' => $users,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Get impersonation history for current user.
     */
    public function history(Request $request)
    {
        $currentUser = Auth::user();
        
        // This would require an impersonation_logs table to track history
        // For now, we'll return empty data with a note
        
        return Inertia::render('Admin/Impersonation/History', [
            'history' => [],
            'note' => 'Impersonation history tracking requires additional database setup.',
        ]);
    }

    /**
     * Validate impersonation permissions (API endpoint).
     */
    public function validatePermission(Request $request, User $user)
    {
        $currentUser = Auth::user();
        
        $canImpersonate = $currentUser->canImpersonate($user);
        $isBeingImpersonated = $user->isBeingImpersonated();
        
        return response()->json([
            'can_impersonate' => $canImpersonate,
            'is_being_impersonated' => $isBeingImpersonated,
            'reason' => $canImpersonate ? null : $this->getImpersonationDenialReason($currentUser, $user),
        ]);
    }

    /**
     * Get reason why impersonation is denied.
     */
    private function getImpersonationDenialReason(User $impersonator, User $target): string
    {
        if ($impersonator->id === $target->id) {
            return 'Cannot impersonate yourself.';
        }

        if ($target->isSuperAdmin()) {
            return 'Cannot impersonate superadmin users.';
        }

        if (!$impersonator->isSuperAdmin() && 
            (!$impersonator->isAdmin() && !$impersonator->isOperator())) {
            return 'Insufficient role privileges for impersonation.';
        }

        if (($impersonator->isAdmin() || $impersonator->isOperator()) && 
            ($target->parent_id !== $impersonator->id || !$target->isStaff())) {
            return 'You can only impersonate your own staff members.';
        }

        if ($target->isBeingImpersonated()) {
            return 'User is already being impersonated by someone else.';
        }

        return 'Impersonation not allowed.';
    }
}
