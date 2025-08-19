import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

const MainLayout = ({ children, title }) => {
  // Add error handling for auth props
  const { auth = {} } = usePage().props;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Add console logging to debug
  // console.log('MainLayout props:', { auth, title });
  // console.log('Auth user data:', auth.user);

  const menuItems = [
    { name: 'Dashboard', icon: 'home', route: 'dashboard' },
    { name: 'User Management', icon: 'users', route: 'users.index' },
    { name: 'Tax Management', icon: 'cash', route: 'tax.index' },
    { name: 'Tax Bill Generation', icon: 'document-text', route: 'tax-bills.index' },
    { name: 'Tax Payer ID', icon: 'identification', route: 'taxpayers.index' },
    { name: 'Operators', icon: 'office-building', route: 'operators.index' },
    { name: 'Audit & Compliance', icon: 'clipboard-check', route: 'audit.index' },
    { name: 'Transactions', icon: 'banknotes', route: 'transactions.index' },
    { name: 'Reports', icon: 'chart-bar', route: 'reports.index' },
    { name: 'Notifications', icon: 'bell', route: 'notifications.index' },
    { name: 'Settings', icon: 'cog', route: 'settings.index' },
    { name: 'Data Analytics', icon: 'chart-pie', route: 'analytics.index' },
    { name: 'API Management', icon: 'code', route: 'api.index' },
    { name: 'Support', icon: 'support', route: 'admin.support.index' },
  ];

  // Wrap the route() function in a try/catch to prevent errors for undefined routes
  const getRoute = (routeName) => {
    try {
      return route(routeName);
    } catch (error) {
      console.error(`Route not found: ${routeName}`);
      return '#';
    }
  };

  // Function to handle logout
  const handleLogout = (e) => {
    e.preventDefault();
    document.getElementById('logout-form').submit();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Hidden logout form */}
      <form id="logout-form" method="POST" action={route('logout')} style={{ display: 'none' }}>
        <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')} />
      </form>

      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-dark-900 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 flex flex-col w-64 max-w-xs bg-gradient-to-b from-primary-700 to-primary-900 overflow-y-auto">
          <div className="flex items-center justify-between h-16 px-4 bg-dark-800">
            <div className="flex items-center">
              <span className="text-xl font-semibold text-white">GTP Portal</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="flex-1 px-2 py-4 space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                href={getRoute(item.route)}
                className="flex items-center px-2 py-2 text-sm font-medium text-white rounded-md hover:bg-primary-700 hover:bg-opacity-75"
              >
                <span>{item.name}</span>
              </Link>
            ))}
            <a
              href="#"
              onClick={handleLogout}
              className="flex items-center px-2 py-2 text-sm font-medium text-white rounded-md hover:bg-primary-700 hover:bg-opacity-75"
            >
              <span>Logout</span>
            </a>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:border-r lg:border-gray-200 lg:bg-gradient-to-b from-primary-700 to-primary-900">
        <div className="flex items-center justify-center h-16 px-4 bg-dark-800">
          <span className="text-xl font-semibold text-white">GTP Portal</span>
        </div>
        <div className="flex flex-col flex-1 overflow-y-auto">
          <nav className="flex-1 px-2 py-4 space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                href={getRoute(item.route)}
                className="flex items-center px-2 py-2 text-sm font-medium text-white rounded-md hover:bg-primary-700 hover:bg-opacity-75"
              >
                <span>{item.name}</span>
              </Link>
            ))}
            <a
              href="#"
              onClick={handleLogout}
              className="flex items-center px-2 py-2 text-sm font-medium text-white rounded-md hover:bg-primary-700 hover:bg-opacity-75"
            >
              <span>Logout</span>
            </a>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col">
        <div className="sticky top-0 z-10 flex h-16 flex-shrink-0 bg-white shadow">
          <button
            type="button"
            className="border-r border-gray-200 px-4 text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <div className="flex flex-1 justify-between px-4">
            <div className="flex flex-1 items-center">
              <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              {/* User dropdown */}
              <div className="relative ml-3">
                <div>
                  <button
                    type="button"
                    className="flex items-center max-w-xs text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    id="user-menu-button"
                    aria-expanded="false"
                    aria-haspopup="true"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  >
                    <span className="sr-only">Open user menu</span>
                    <div className="h-8 w-auto px-2 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs">
                      {auth.user?.name}
                    </div>
                    <svg className="ml-1 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>

                {userDropdownOpen && (
                  <div
                    className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10"
                    role="menu"
                    aria-orientation="vertical"
                    aria-labelledby="user-menu-button"
                    tabIndex="-1"
                  >
                    <Link
                      href={route('profile.show')}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      role="menuitem"
                      tabIndex="-1"
                      id="user-menu-item-0"
                    >
                      My Profile
                    </Link>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLogout(e);
                      }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      role="menuitem"
                      tabIndex="-1"
                      id="user-menu-item-1"
                    >
                      Logout
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <main className="flex-1">
          <div className="py-6">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
