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

        // Check if user is an operator
        if (!$user->isOperator()) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Access denied. Only operators can access this resource.'], 403);
            }
            
            abort(403, 'Access denied. Only operators can access this resource.');
        }

        // Check if operator is active
        if (!$user->operator || $user->operator->status !== 'active') {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'Operator account is inactive.'], 403);
            }
            
            abort(403, 'Operator account is inactive.');
        }

        return $next($request);
    }
}
