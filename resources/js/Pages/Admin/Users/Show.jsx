import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { 
    UserIcon, 
    EnvelopeIcon, 
    CalendarIcon, 
    ShieldCheckIcon,
    ArrowLeftIcon,
    PencilIcon
} from '@heroicons/react/24/outline';

export default function Show({ auth, user }) {
    const getRoleBadgeColor = (role) => {
        const colors = {
            superadmin: 'bg-purple-100 text-purple-800 border-purple-200',
            admin: 'bg-blue-100 text-blue-800 border-blue-200',
            operator: 'bg-green-100 text-green-800 border-green-200',
            staff: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[role] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">User Details</h2>}
        >
            <Head title={`User: ${user.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-xl sm:rounded-lg">
                        <div className="p-6 lg:p-8">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center space-x-4">
                                    <Link
                                        href="/users"
                                        className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        <ArrowLeftIcon className="h-4 w-4 mr-2" />
                                        Back to Users
                                    </Link>
                                    <h1 className="text-3xl font-bold text-gray-900">
                                        User Details
                                    </h1>
                                </div>
                                <Link
                                    href={`/admin/users/${user.id}/edit`}
                                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <PencilIcon className="h-4 w-4 mr-2" />
                                    Edit User
                                </Link>
                            </div>

                            {/* User Information Card */}
                            <div className="bg-gray-50 rounded-lg p-6 mb-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-3">
                                            <UserIcon className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Full Name</p>
                                                <p className="text-lg text-gray-900">{user.name}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center space-x-3">
                                            <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Email Address</p>
                                                <p className="text-lg text-gray-900">{user.email}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-3">
                                            <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Role</p>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.role)}`}>
                                                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center space-x-3">
                                            <CalendarIcon className="h-5 w-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Created</p>
                                                <p className="text-lg text-gray-900">
                                                    {new Date(user.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="mb-8">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Account Status</h3>
                                <div className="flex items-center space-x-2">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        user.active 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {user.active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>

                            {/* Parent Information */}
                            {user.parent && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Parent User</h3>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-600">Managed by:</p>
                                        <p className="text-lg font-medium text-gray-900">{user.parent.name}</p>
                                        <p className="text-sm text-gray-500">{user.parent.email}</p>
                                    </div>
                                </div>
                            )}

                            {/* Menu Items */}
                            {user.menu_items && user.menu_items.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Assigned Menu Items</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {user.menu_items.map((menuItem) => (
                                            <div key={menuItem.id} className="bg-gray-50 rounded-lg p-3">
                                                <p className="font-medium text-gray-900">{menuItem.name}</p>
                                                <p className="text-sm text-gray-500">{menuItem.category}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Children Users */}
                            {user.children && user.children.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Managed Users</h3>
                                    <div className="bg-gray-50 rounded-lg overflow-hidden">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Name
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Email
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Role
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {user.children.map((child) => (
                                                    <tr key={child.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {child.name}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {child.email}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeColor(child.role)}`}>
                                                                {child.role.charAt(0).toUpperCase() + child.role.slice(1)}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                child.active 
                                                                    ? 'bg-green-100 text-green-800' 
                                                                    : 'bg-red-100 text-red-800'
                                                            }`}>
                                                                {child.active ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
