import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { User, Mail, Lock, Eye, EyeOff, Building, Phone, MapPin, FileText, Badge, Save, ArrowLeft } from 'lucide-react';

export default function Edit({ auth, user, operator }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        company_name: operator?.name || '',
        license_number: operator?.license_number || '',
        company_email: operator?.email || '',
        contact_person: operator?.contact_person || '',
        phone: operator?.phone || '',
        address: operator?.address || '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('operator.profile.update'));
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Edit Profile
                    </h2>
                </div>
            }
        >
            <Head title="Edit Profile" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-t-lg p-8 text-white">
                        <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                                {getInitials(data.name || user.name)}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold">{data.name || user.name}</h1>
                                <p className="text-blue-100">Edit Profile Information</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={submit} className="bg-white rounded-b-lg shadow-lg">
                        <div className="p-8 space-y-8">
                            {/* Personal Information */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-4">
                                        <User className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                    errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                        {errors.name && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                            Personal Email
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                    errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter your email address"
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Company Information */}
                            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center mr-4">
                                        <Building className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900">Company Information</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Name
                                        </label>
                                        <div className="relative">
                                            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="company_name"
                                                type="text"
                                                value={data.company_name}
                                                onChange={(e) => setData('company_name', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    errors.company_name ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter company name"
                                            />
                                        </div>
                                        {errors.company_name && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.company_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="license_number" className="block text-sm font-medium text-gray-700 mb-2">
                                            License Number
                                        </label>
                                        <div className="relative">
                                            <Badge className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="license_number"
                                                type="text"
                                                value={data.license_number}
                                                onChange={(e) => setData('license_number', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    errors.license_number ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter license number"
                                            />
                                        </div>
                                        {errors.license_number && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.license_number}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="company_email" className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Email
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="company_email"
                                                type="email"
                                                value={data.company_email}
                                                onChange={(e) => setData('company_email', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    errors.company_email ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter company email"
                                            />
                                        </div>
                                        {errors.company_email && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.company_email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700 mb-2">
                                            Contact Person
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="contact_person"
                                                type="text"
                                                value={data.contact_person}
                                                onChange={(e) => setData('contact_person', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    errors.contact_person ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter contact person name"
                                            />
                                        </div>
                                        {errors.contact_person && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.contact_person}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                            Phone Number
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="phone"
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter phone number"
                                            />
                                        </div>
                                        {errors.phone && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Address
                                        </label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                            <textarea
                                                id="address"
                                                rows={3}
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none ${
                                                    errors.address ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter company address"
                                            />
                                        </div>
                                        {errors.address && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.address}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Security Settings */}
                            <div className="bg-gradient-to-r from-purple-50 to-violet-50 rounded-lg p-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mr-4">
                                        <Lock className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900">Security Settings</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                                                    errors.password ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Leave blank to keep current password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirm New Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                id="password_confirmation"
                                                type={showPasswordConfirmation ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                                                    errors.password_confirmation ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                                }`}
                                                placeholder="Confirm your new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showPasswordConfirmation ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <p className="mt-2 text-sm text-red-600 flex items-center">
                                                <span className="w-4 h-4 mr-1">⚠️</span>
                                                {errors.password_confirmation}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Password Requirements */}
                                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Password Requirements:</h4>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li className="flex items-center">
                                            <span className="w-4 h-4 mr-2">✓</span>
                                            At least 8 characters long
                                        </li>
                                        <li className="flex items-center">
                                            <span className="w-4 h-4 mr-2">✓</span>
                                            Contains uppercase and lowercase letters
                                        </li>
                                        <li className="flex items-center">
                                            <span className="w-4 h-4 mr-2">✓</span>
                                            Contains at least one number
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => window.history.back()}
                                    className="flex items-center px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                >
                                    <ArrowLeft className="w-5 h-5 mr-2" />
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    {processing ? (
                                        <>
                                            <div className="w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5 mr-2" />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
