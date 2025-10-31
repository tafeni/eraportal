import { Link, usePage } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import { NotificationProvider, useNotification } from '@/Contexts/NotificationContext';

// Flash message handler component
function FlashMessageHandler() {
    const { flash } = usePage().props;
    const { success, error, warning, info } = useNotification();

    useEffect(() => {
        if (flash?.success) {
            success(flash.success);
        }
        if (flash?.error) {
            error(flash.error);
        }
        if (flash?.warning) {
            warning(flash.warning);
        }
        if (flash?.info) {
            info(flash.info);
        }
    }, [flash, success, error, warning, info]);

    return null;
}

function AuthenticatedLayoutContent({ children }) {
    const { auth, url, menuItems: userMenuItems, impersonationNotice } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const user = auth.user;

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setProfileDropdownOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debug output to console
    // console.log('Auth user data:', user);
    // console.log('User role:', user?.role);

    // Role detection logic
    const isOperator = user?.role === 'operator';
    const isAdmin = user?.role === 'admin';
    const isSuperAdmin = user?.role === 'superadmin';
    const isStaff = user?.role === 'staff';
    
    // Determine if staff belongs to operator or admin based on parent relationship
    const isOperatorStaff = isStaff && user?.parent?.role === 'operator';
    const isAdminStaff = isStaff && (user?.parent?.role === 'admin' || user?.parent?.role === 'superadmin');

    // Use dynamic menu items from backend if available, otherwise fallback to static menus
    const dynamicMenuItems = userMenuItems || [];
    
    // Fallback static menu items for different user types (for backward compatibility)
    const adminMenuItems = [
        { name: 'Dashboard', href: '/dashboard', icon: '📊' },
        { name: 'User Management', href: '/users', icon: '👥' },
        { name: 'Tax Management', href: '/tax', icon: '💰' },
        { name: 'Tax Bill Generation', href: '/tax-bills', icon: '📄' },
        { name: 'Tax Payer ID Management', href: '/taxpayers', icon: '🆔' },
        { name: 'Operators', href: '/operators', icon: '🏢' },
        { name: 'Audit and Compliance', href: '/audit', icon: '🔍' },
        { name: 'Transactions', href: '/transactions', icon: '💳' },
        { name: 'Reports', href: '/reports', icon: '📈' },
        { name: 'Notifications', href: '/notifications', icon: '🔔' },
        { name: 'Settings', href: '/settings', icon: '⚙️' },
        { name: 'Data Analytics', href: '/analytics', icon: '📊' },
        { name: 'API Management', href: '/api-management', icon: '🔧' },
        { name: 'Support', href: '/support', icon: '💬' }
    ];

    const operatorMenuItems = [
        { name: 'Dashboard', href: '/operator/dashboard', icon: '📊' },
        { name: 'Transactions', href: '/operator/transactions', icon: '💳' },
        { name: 'Taxpayers', href: '/operator/taxpayers', icon: '👥' },
        { name: 'Tax Bills', href: '/operator/tax-bills', icon: '📄' },
        { name: 'External Payments', href: '/operator/external-payments', icon: '💰' },
        { name: 'Profile', href: '/operator/profile', icon: '👤' },
        { name: 'Reports', href: '/operator/reports', icon: '📈' },
        { name: 'Support', href: '/operator/support', icon: '💬' }
    ];

    // Select appropriate menu items based on role and hierarchical assignment system
    let menuItems = [];
    
    if (isSuperAdmin) {
        // Superadmin always gets all admin menu items (they have full access)
        menuItems = adminMenuItems;
    } else if (isAdmin || isAdminStaff) {
        // Admin and Admin Staff see intersection of available admin menus and assigned menus
        if (dynamicMenuItems && Array.isArray(dynamicMenuItems) && dynamicMenuItems.length > 0) {
            const assignedMenuUrls = dynamicMenuItems.map(item => item.url || item.route);
            menuItems = adminMenuItems.filter(staticItem => 
                assignedMenuUrls.includes(staticItem.href)
            );
        } else {
            // No assigned menus = no access
            menuItems = [];
        }
    } else if (isOperator || isOperatorStaff) {
        // Operators see intersection of assigned menus with BOTH operator and admin menus
        // This allows operators to access admin-level functionality if specifically assigned
        if (dynamicMenuItems && Array.isArray(dynamicMenuItems) && dynamicMenuItems.length > 0) {
            const assignedMenuUrls = dynamicMenuItems.map(item => item.url || item.route);
            
            // Check both operator and admin menu items for matches
            const allAvailableMenuItems = [...operatorMenuItems, ...adminMenuItems];
            menuItems = allAvailableMenuItems.filter(staticItem => 
                assignedMenuUrls.includes(staticItem.href)
            );
        } else {
            // No assigned menus = no access
            menuItems = [];
        }
    } else {
        // Unknown role = no access
        menuItems = [];
    }
    const isOperatorLayout = isOperator || isOperatorStaff;
    const sidebarBg = isOperatorLayout ? 'from-blue-800 to-blue-900' : 'from-slate-800 to-slate-900';
    const headerBg = isOperatorLayout ? 'bg-blue-600' : 'bg-slate-700';
    const activeMenuBg = isOperatorLayout ? 'bg-blue-700' : 'bg-slate-600';
    const hoverMenuBg = isOperatorLayout ? 'hover:bg-blue-700' : 'hover:bg-slate-600';

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Flash Message Handler */}
            <FlashMessageHandler />
            
            {/* Impersonation Notice */}
            {impersonationNotice && (
                <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-sm font-medium text-center">
                    <span className="mr-2">⚠️</span>
                    You are impersonating {impersonationNotice.impersonated_user} 
                    <span className="mx-2">|</span>
                    <Link 
                        href="/impersonation/stop" 
                        method="post" 
                        className="underline hover:no-underline font-semibold"
                    >
                        Stop Impersonation
                    </Link>
                </div>
            )}

            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                >
                    <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
                </div>
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b ${sidebarBg} transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0`}>
                {/* Logo/Brand */}
                <div className={`flex items-center justify-center h-16 px-4 ${headerBg}`}>
                    <h1 className="text-xl font-bold text-white">
                        {isOperatorLayout ? 'Operator Portal' : 'Admin Portal'}
                    </h1>
                </div>

                {/* Navigation */}
                <nav className="mt-8">
                    <div className="px-4 pb-2">
                        <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                            {isOperatorLayout ? 'Operator Menu' : 'Admin Menu'}
                        </p>
                    </div>
                    <div className="space-y-1 px-2">
                        {menuItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`${
                                    url === item.href
                                        ? `text-white ${activeMenuBg} border-r-4 ${isOperatorLayout ? 'border-blue-400' : 'border-slate-400'}`
                                        : `text-gray-300 ${hoverMenuBg} hover:text-white`
                                } group flex items-center px-4 py-3 text-sm font-medium rounded-l-lg transition-colors duration-200`}
                            >
                                <span className="mr-3 text-lg">{item.icon}</span>
                                {item.name}
                            </Link>
                        ))}
                    </div>
                </nav>
            </div>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top navigation - Fixed to top */}
                <header className={`sticky top-0 z-30 ${headerBg} shadow-md`}>
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-16">
                            <div className="flex items-center">
                                {/* Mobile menu button */}
                                <button
                                    type="button"
                                    className="lg:hidden p-2 rounded-md text-white hover:text-gray-200 hover:bg-opacity-20 hover:bg-black focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                                    onClick={() => setSidebarOpen(!sidebarOpen)}
                                >
                                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </button>

                                {/* Breadcrumb or page title */}
                                <div className="ml-4 lg:ml-0">
                                    <h2 className="text-lg font-semibold text-white">
                                        {isOperatorLayout ? 'Operator Dashboard' : 'Admin Dashboard'}
                                    </h2>
                                </div>
                            </div>

                            {/* User menu with dropdown */}
                            <div className="flex items-center space-x-4">
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        type="button"
                                        className="flex items-center space-x-3 text-white hover:bg-white hover:bg-opacity-10 rounded-lg px-3 py-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-20"
                                        onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                    >
                                        <div className="flex items-center space-x-2">
                                            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium text-white">
                                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                </span>
                                            </div>
                                            <div className="text-left">
                                                <div className="text-sm font-medium text-white">{user?.name}</div>
                                                <div className="text-xs text-white text-opacity-80">
                                                    {isOperatorLayout ? 'Operator' : 'Administrator'}
                                                </div>
                                            </div>
                                        </div>
                                        <svg
                                            className={`w-4 h-4 text-white transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {/* Dropdown menu */}
                                    {profileDropdownOpen && (
                                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                                            <div className="py-1">
                                                {/* Profile Header */}
                                                <div className="px-4 py-3 border-b border-gray-100">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                                            <span className="text-lg font-bold text-white">
                                                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{user?.name}</div>
                                                            <div className="text-sm text-gray-500">{user?.email}</div>
                                                            <div className="text-xs text-blue-600 font-medium">
                                                                {isOperatorLayout ? 'Operator' : 'Administrator'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Profile Menu Items */}
                                                <div className="py-1">
                                                    <Link
                                                        href="/profile"
                                                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150"
                                                        onClick={() => setProfileDropdownOpen(false)}
                                                    >
                                                        <svg className="w-4 h-4 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                        </svg>
                                                        View Profile
                                                    </Link>

                                                    <Link
                                                        href="/profile/edit"
                                                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150"
                                                        onClick={() => setProfileDropdownOpen(false)}
                                                    >
                                                        <svg className="w-4 h-4 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                        Edit Profile
                                                    </Link>

                                                    {(isAdmin || isSuperAdmin) && (
                                                        <Link
                                                            href="/settings"
                                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150"
                                                            onClick={() => setProfileDropdownOpen(false)}
                                                        >
                                                            <svg className="w-4 h-4 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            </svg>
                                                            Account Settings
                                                        </Link>
                                                    )}

                                                    {isAdmin && (
                                                        <Link
                                                            href="/admin/preferences"
                                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150"
                                                            onClick={() => setProfileDropdownOpen(false)}
                                                        >
                                                            <svg className="w-4 h-4 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                                                            </svg>
                                                            Admin Preferences
                                                        </Link>
                                                    )}
                                                </div>

                                                {/* Separator */}
                                                <div className="border-t border-gray-100"></div>

                                                {/* Logout */}
                                                <div className="py-1">
                                                    <Link
                                                        href="/logout"
                                                        method="post"
                                                        as="button"
                                                        className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50 hover:text-red-900 transition-colors duration-150"
                                                        onClick={() => setProfileDropdownOpen(false)}
                                                    >
                                                        <svg className="w-4 h-4 mr-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                                        </svg>
                                                        Sign Out
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1">
                    <div className="py-6">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default function AuthenticatedLayout({ children }) {
    return (
        <NotificationProvider>
            <AuthenticatedLayoutContent>{children}</AuthenticatedLayoutContent>
        </NotificationProvider>
    );
}
