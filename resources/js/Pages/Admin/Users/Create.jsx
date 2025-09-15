import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ArrowLeftIcon,
    UserIcon,
    EnvelopeIcon,
    LockClosedIcon,
    ShieldCheckIcon
} from '@heroicons/react/24/outline';

export default function Create({ auth, availableRoles = [], menuItems = [], canAssignRoles = false }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: '',
        menu_items: []
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/users', {
            preserveScroll: true,
        });
    };

    const handleMenuItemToggle = (menuItemId) => {
        const currentMenuItems = [...data.menu_items];
        const index = currentMenuItems.indexOf(menuItemId);

        if (index > -1) {
            currentMenuItems.splice(index, 1);
        } else {
            currentMenuItems.push(menuItemId);
        }

        setData('menu_items', currentMenuItems);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Create New User</h2>}
        >
            <Head title="Create New User" />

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
                                        Create New User
                                    </h1>
                                </div>
                            </div>

                            {/* Create Form */}
                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Basic Information */}
                                <div className="bg-gray-50 rounded-lg p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-6">Basic Information</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                                <UserIcon className="h-4 w-4 inline mr-1" />
                                                Full Name
                                            </label>
                                            <input
                                                type="text"
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                                required
                                            />
                                            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                                <EnvelopeIcon className="h-4 w-4 inline mr-1" />
                                                Email Address
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                                required
                                            />
                                            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                                        </div>
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="bg-gray-50 rounded-lg p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-6">Password</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                                <LockClosedIcon className="h-4 w-4 inline mr-1" />
                                                Password
                                            </label>
                                            <input
                                                type="password"
                                                id="password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                                required
                                            />
                                            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-2">
                                                <LockClosedIcon className="h-4 w-4 inline mr-1" />
                                                Confirm Password
                                            </label>
                                            <input
                                                type="password"
                                                id="password_confirmation"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Role & Permissions - Visible to superadmin, admin, and operator */}
                                {canAssignRoles && (
                                    <div className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-medium text-gray-900 mb-6">Role & Permissions</h3>
                                        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                            <p className="text-sm text-blue-700">
                                                <ShieldCheckIcon className="h-4 w-4 inline mr-1" />
                                                You can assign roles and menu permissions based on your role hierarchy.
                                            </p>
                                        </div>

                                        <div className="mb-6">
                                            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                                                <ShieldCheckIcon className="h-4 w-4 inline mr-1" />
                                                User Role
                                            </label>
                                            <select
                                                id="role"
                                                value={data.role}
                                                onChange={(e) => setData('role', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                                required
                                            >
                                                <option value="">Select a role</option>
                                                {(availableRoles || []).map((role) => (
                                                    <option key={role} value={role}>
                                                        {role.charAt(0).toUpperCase() + role.slice(1)}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
                                        </div>

                                        {/* Menu Items */}
                                        {menuItems && menuItems.length > 0 && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-4">
                                                    Assign Menu Items
                                                </label>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {menuItems.map((menuItem) => (
                                                        <div key={menuItem.id} className="flex items-center">
                                                            <input
                                                                type="checkbox"
                                                                id={`menu_${menuItem.id}`}
                                                                checked={data.menu_items.includes(menuItem.id)}
                                                                onChange={() => handleMenuItemToggle(menuItem.id)}
                                                                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                            />
                                                            <label htmlFor={`menu_${menuItem.id}`} className="ml-2 text-sm text-gray-700">
                                                                {menuItem.name}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                {/* Message for non-superadmin users */}
                                {!canAssignRoles && (
                                    <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                                        <h3 className="text-lg font-medium text-yellow-800 mb-2">Role & Permissions</h3>
                                        <p className="text-sm text-yellow-700">
                                            <ShieldCheckIcon className="h-4 w-4 inline mr-1" />
                                            Only superadmin users can assign roles and menu permissions. The new user will be created without a specific role assignment.
                                        </p>
                                    </div>
                                )}

                                {/* Submit Buttons */}
                                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                                    <Link
                                        href="/users"
                                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                    >
                                        {processing ? 'Creating...' : 'Create User'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
