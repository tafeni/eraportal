import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { 
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Calendar,
    Save,
    X,
    Eye,
    EyeOff,
    Building,
    Users,
    Briefcase
} from 'lucide-react';

export default function Edit({ taxpayer, operator }) {
    const { data, setData, put, processing, errors, reset } = useForm({
        first_name: taxpayer.first_name || '',
        middle_name: taxpayer.middle_name || '',
        last_name: taxpayer.last_name || '',
        email: taxpayer.email || '',
        phone: taxpayer.phone || '',
        address: taxpayer.address || '',
        tax_id: taxpayer.tax_id || '',
        bvn: taxpayer.bvn || '',
        nin: taxpayer.nin || '',
        gender: taxpayer.gender || '',
        occupation: taxpayer.occupation || '',
        date_of_birth: taxpayer.date_of_birth || '',
        local_government: taxpayer.local_government || '',
        preferred_tax_office: taxpayer.preferred_tax_office || '',
        is_public_servant: taxpayer.is_public_servant || false,
        status: taxpayer.status || 'active'
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('operator.taxpayers.update', taxpayer.id));
    };

    const handleCancel = () => {
        reset();
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Edit ${taxpayer.first_name} ${taxpayer.last_name}`} />

            <div className="py-6">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <Link
                                        href="/operator/taxpayers"
                                        className="mr-4 p-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition-colors"
                                    >
                                        <ArrowLeft className="h-5 w-5" />
                                    </Link>
                                    <div>
                                        <h1 className="text-2xl font-bold flex items-center">
                                            <User className="mr-3 h-8 w-8" />
                                            Edit Taxpayer
                                        </h1>
                                        <p className="mt-2 text-blue-100">
                                            Update taxpayer information for {taxpayer.first_name} {taxpayer.last_name}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Edit Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-6">
                            {/* Personal Information */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <User className="h-5 w-5 mr-2 text-blue-600" />
                                        Personal Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                First Name *
                                            </label>
                                            <input
                                                type="text"
                                                value={data.first_name}
                                                onChange={(e) => setData('first_name', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.first_name ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                                required
                                            />
                                            {errors.first_name && (
                                                <p className="mt-1 text-sm text-red-600">{errors.first_name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Middle Name
                                            </label>
                                            <input
                                                type="text"
                                                value={data.middle_name}
                                                onChange={(e) => setData('middle_name', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.middle_name ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.middle_name && (
                                                <p className="mt-1 text-sm text-red-600">{errors.middle_name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Last Name *
                                            </label>
                                            <input
                                                type="text"
                                                value={data.last_name}
                                                onChange={(e) => setData('last_name', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.last_name ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                                required
                                            />
                                            {errors.last_name && (
                                                <p className="mt-1 text-sm text-red-600">{errors.last_name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Gender
                                            </label>
                                            <select
                                                value={data.gender}
                                                onChange={(e) => setData('gender', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.gender ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                            </select>
                                            {errors.gender && (
                                                <p className="mt-1 text-sm text-red-600">{errors.gender}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Date of Birth
                                            </label>
                                            <input
                                                type="date"
                                                value={data.date_of_birth}
                                                onChange={(e) => setData('date_of_birth', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.date_of_birth ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.date_of_birth && (
                                                <p className="mt-1 text-sm text-red-600">{errors.date_of_birth}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Occupation
                                            </label>
                                            <input
                                                type="text"
                                                value={data.occupation}
                                                onChange={(e) => setData('occupation', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.occupation ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.occupation && (
                                                <p className="mt-1 text-sm text-red-600">{errors.occupation}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <Mail className="h-5 w-5 mr-2 text-green-600" />
                                        Contact Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Email Address
                                            </label>
                                            <input
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.email ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.email && (
                                                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.phone ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.phone && (
                                                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                            )}
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Address
                                            </label>
                                            <textarea
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                                rows={3}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.address ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.address && (
                                                <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tax Information */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <CreditCard className="h-5 w-5 mr-2 text-purple-600" />
                                        Tax & Identification Information
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Tax ID
                                            </label>
                                            <input
                                                type="text"
                                                value={data.tax_id}
                                                onChange={(e) => setData('tax_id', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.tax_id ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.tax_id && (
                                                <p className="mt-1 text-sm text-red-600">{errors.tax_id}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                BVN
                                            </label>
                                            <input
                                                type="text"
                                                value={data.bvn}
                                                onChange={(e) => setData('bvn', e.target.value)}
                                                maxLength={11}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.bvn ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.bvn && (
                                                <p className="mt-1 text-sm text-red-600">{errors.bvn}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                NIN
                                            </label>
                                            <input
                                                type="text"
                                                value={data.nin}
                                                onChange={(e) => setData('nin', e.target.value)}
                                                maxLength={11}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.nin ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.nin && (
                                                <p className="mt-1 text-sm text-red-600">{errors.nin}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Local Government
                                            </label>
                                            <input
                                                type="text"
                                                value={data.local_government}
                                                onChange={(e) => setData('local_government', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.local_government ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.local_government && (
                                                <p className="mt-1 text-sm text-red-600">{errors.local_government}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Preferred Tax Office
                                            </label>
                                            <input
                                                type="text"
                                                value={data.preferred_tax_office}
                                                onChange={(e) => setData('preferred_tax_office', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.preferred_tax_office ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            />
                                            {errors.preferred_tax_office && (
                                                <p className="mt-1 text-sm text-red-600">{errors.preferred_tax_office}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Status
                                            </label>
                                            <select
                                                value={data.status}
                                                onChange={(e) => setData('status', e.target.value)}
                                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.status ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="suspended">Suspended</option>
                                            </select>
                                            {errors.status && (
                                                <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-6">
                                        <label className="flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={data.is_public_servant}
                                                onChange={(e) => setData('is_public_servant', e.target.checked)}
                                                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">Public Servant</span>
                                        </label>
                                        {errors.is_public_servant && (
                                            <p className="mt-1 text-sm text-red-600">{errors.is_public_servant}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <div className="flex items-center justify-end space-x-4">
                                        <button
                                            type="button"
                                            onClick={handleCancel}
                                            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            <X className="h-4 w-4 mr-2 inline" />
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Save className="h-4 w-4 mr-2 inline" />
                                            {processing ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
