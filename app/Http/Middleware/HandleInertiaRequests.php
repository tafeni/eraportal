<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Illuminate\Support\Facades\Session;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        
        // Load parent relationship if user exists
        if ($user) {
            $user->load('parent');
        }
        
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'active' => $user->active ?? true,
                    'is_superadmin' => $user->isSuperAdmin(),
                    'is_admin' => $user->isAdmin(),
                    'is_operator' => $user->isOperator(),
                    'is_staff' => $user->isStaff(),
                    'parent' => $user->parent ? [
                        'id' => $user->parent->id,
                        'name' => $user->parent->name,
                        'email' => $user->parent->email,
                        'role' => $user->parent->role,
                    ] : null,
                ] : null,
            ],
            'menuItems' => $user ? $user->menuItems()
                ->where('menu_items.active', true)
                ->where('user_menu_items.active', true)
                ->orderBy('menu_items.sort_order', 'asc')
                ->orderBy('menu_items.display_name', 'asc')
                ->select('menu_items.*')
                ->get() : [],
            'impersonationNotice' => Session::get('impersonation_notice'),
            'flash' => [
                'success' => Session::get('success'),
                'error' => Session::get('error'),
                'warning' => Session::get('warning'),
                'info' => Session::get('info'),
            ],
        ];
    }
}
