<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class OperatorMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!auth()->check()) {
            return redirect()->route('login');
        }

        $user = auth()->user();

        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }

        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Access denied. Only operators and operator staff can access this resource.'], 403);
            }
            
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Check if operator is active (only for actual operators, not operator staff)
        if ($isOperator) {
            if (!$user->operator || $user->operator->status !== 'active') {
                if ($request->expectsJson()) {
                    return response()->json(['error' => 'Operator account is inactive.'], 403);
                }
                
                abort(403, 'Operator account is inactive.');
            }
        } elseif ($isOperatorStaff) {
            // For operator staff, check if their parent operator is active
            if (!$user->parent->operator || $user->parent->operator->status !== 'active') {
                if ($request->expectsJson()) {
                    return response()->json(['error' => 'Parent operator account is inactive.'], 403);
                }
                
                abort(403, 'Parent operator account is inactive.');
            }
        }

        return $next($request);
    }
}
