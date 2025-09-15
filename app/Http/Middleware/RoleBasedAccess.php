<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class RoleBasedAccess
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  $roles - Comma-separated list of allowed roles
     * @param  string|null  $permission - Optional permission to check
     */
    public function handle(Request $request, Closure $next, string $roles = null, string $permission = null): Response
    {
        $user = Auth::user();

        // Check if user is authenticated
        if (!$user) {
            return redirect()->route('login');
        }

        // If roles are specified, check if user has one of the allowed roles
        if ($roles) {
            $allowedRoles = preg_split('/[,|]/', $roles);

            $userRole = $user->role;

            if (!in_array($userRole, $allowedRoles)) {
                abort(403, 'Access denied. Insufficient role privileges.');
            }
        }

        // If permission is specified, check if user has the permission
        if ($permission && !$user->hasPermission($permission)) {
            abort(403, 'Access denied. Missing required permission: ' . $permission);
        }

        // Check if user is being impersonated and handle accordingly
        if ($user->isBeingImpersonated()) {
            // Add impersonation notice to the request
            $request->attributes->set('impersonation_notice', [
                'impersonated_user' => $user->name,
                'impersonator' => $user->impersonatedBy->name ?? 'Unknown',
                'started_at' => $user->impersonation_started_at
            ]);
        }

        return $next($request);
    }
}
