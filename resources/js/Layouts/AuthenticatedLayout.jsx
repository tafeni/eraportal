import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ children }) {
    const { auth, url } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const user = auth.user;

    // Debug output to console
    // console.log('Auth user data:', user);
    // console.log('User role:', user?.role);

    // Role detection logic
    const isOperator = user?.role === 'operator';
    const isAdmin = user?.role === 'admin';

    // Define menu items for different user types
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
        { name: 'Profile', href: '/operator/profile', icon: '👤' },
        { name: 'Reports', href: '/operator/reports', icon: '📈' },
        { name: 'Support', href: '/operator/support', icon: '💬' }
    ];

    // Select appropriate menu items and colors based on user role
    const menuItems = isOperator ? operatorMenuItems : adminMenuItems;
    const sidebarBg = isOperator ? 'from-blue-800 to-blue-900' : 'from-slate-800 to-slate-900';
    const headerBg = isOperator ? 'bg-blue-600' : 'bg-slate-700';
    const activeMenuBg = isOperator ? 'bg-blue-700' : 'bg-slate-600';
    const hoverMenuBg = isOperator ? 'hover:bg-blue-700' : 'hover:bg-slate-600';

    return (
        <div className="min-h-screen bg-gray-50">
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
                        {isOperator ? 'Operator Portal' : 'Admin Portal'}
                    </h1>
                </div>

                {/* Navigation */}
                <nav className="mt-8">
                    <div className="px-4 pb-2">
                        <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                            {isOperator ? 'Operator Menu' : 'Admin Menu'}
                        </p>
                    </div>
                    <div className="space-y-1 px-2">
                        {menuItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`${
                                    url === item.href
                                        ? `text-white ${activeMenuBg} border-r-4 ${isOperator ? 'border-blue-400' : 'border-slate-400'}`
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
                                        {isOperator ? 'Operator Dashboard' : 'Admin Dashboard'}
                                    </h2>
                                </div>
                            </div>

                            {/* User menu */}
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                            <span className="text-sm font-medium text-white">
                                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-white">{user?.name}</span>
                                            <div className="text-xs text-white text-opacity-80">
                                                {isOperator ? 'Operator' : 'Administrator'}
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                    >
                                        Logout
                                    </Link>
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
