import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Edit({ taxpayer }) {
  const { data, setData, put, processing, errors } = useForm({
    first_name: taxpayer.first_name || '',
    last_name: taxpayer.last_name || '',
    bvn: taxpayer.bvn || '',
    nin: taxpayer.nin || '',
    type_of_game: taxpayer.type_of_game || '',
    email: taxpayer.email || '',
    gender: taxpayer.gender || '',
    marital_status: taxpayer.marital_status || '',
    business_sector: taxpayer.business_sector || '',
    is_public_servant: taxpayer.is_public_servant || false,
    occupation: taxpayer.occupation || '',
    local_government: taxpayer.local_government || '',
    preferred_tax_office: taxpayer.preferred_tax_office || '',
    lcda: taxpayer.lcda || '',
    phone: taxpayer.phone || '',
    address: taxpayer.address || '',
    date_of_birth: taxpayer.date_of_birth || '',
    status: taxpayer.status || 'active',
    registration_date: taxpayer.registration_date || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('taxpayers.update', taxpayer.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title={`Edit Taxpayer: ${taxpayer.first_name} ${taxpayer.last_name}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">
              Edit Taxpayer: {taxpayer.first_name} {taxpayer.last_name}
            </h1>
            <div className="flex space-x-2">
              <Link
                href={route('taxpayers.show', taxpayer.id)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                View Details
              </Link>
              <Link
                href={route('taxpayers.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Taxpayers
              </Link>
            </div>
          </div>

          <div className="bg-white shadow overflow-hidden rounded-md">
            <div className="px-4 py-5 sm:px-6 bg-gray-50">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Taxpayer ID: {taxpayer.tax_id}</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Registration Date: {new Date(taxpayer.registration_date).toLocaleDateString()}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                {/* Personal Information Section */}
                <div className="sm:col-span-6">
                  <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Personal Information</h3>
                </div>

                {/* First Name */}
                <div className="sm:col-span-3">
                  <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="first_name"
                      id="first_name"
                      value={data.first_name}
                      onChange={(e) => setData('first_name', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.first_name && <div className="text-red-500 text-xs mt-1">{errors.first_name}</div>}
                </div>

                {/* Last Name */}
                <div className="sm:col-span-3">
                  <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="last_name"
                      id="last_name"
                      value={data.last_name}
                      onChange={(e) => setData('last_name', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.last_name && <div className="text-red-500 text-xs mt-1">{errors.last_name}</div>}
                </div>

                {/* BVN */}
                <div className="sm:col-span-3">
                  <label htmlFor="bvn" className="block text-sm font-medium text-gray-700">
                    BVN
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="bvn"
                      id="bvn"
                      value={data.bvn}
                      onChange={(e) => setData('bvn', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.bvn && <div className="text-red-500 text-xs mt-1">{errors.bvn}</div>}
                </div>

                {/* NIN */}
                <div className="sm:col-span-3">
                  <label htmlFor="nin" className="block text-sm font-medium text-gray-700">
                    NIN
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="nin"
                      id="nin"
                      value={data.nin}
                      onChange={(e) => setData('nin', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.nin && <div className="text-red-500 text-xs mt-1">{errors.nin}</div>}
                </div>

                {/* Email */}
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <div className="mt-1">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                </div>

                {/* Phone */}
                <div className="sm:col-span-3">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="phone"
                      id="phone"
                      value={data.phone}
                      onChange={(e) => setData('phone', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
                </div>

                {/* Gender */}
                <div className="sm:col-span-3">
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                    Gender
                  </label>
                  <div className="mt-1">
                    <select
                      id="gender"
                      name="gender"
                      value={data.gender}
                      onChange={(e) => setData('gender', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  {errors.gender && <div className="text-red-500 text-xs mt-1">{errors.gender}</div>}
                </div>

                {/* Marital Status */}
                <div className="sm:col-span-3">
                  <label htmlFor="marital_status" className="block text-sm font-medium text-gray-700">
                    Marital Status
                  </label>
                  <div className="mt-1">
                    <select
                      id="marital_status"
                      name="marital_status"
                      value={data.marital_status}
                      onChange={(e) => setData('marital_status', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    >
                      <option value="">Select Marital Status</option>
                      <option value="single">Single</option>
                      <option value="married">Married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                    </select>
                  </div>
                  {errors.marital_status && <div className="text-red-500 text-xs mt-1">{errors.marital_status}</div>}
                </div>

                {/* Date of Birth */}
                <div className="sm:col-span-3">
                  <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">
                    Date of Birth
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      name="date_of_birth"
                      id="date_of_birth"
                      value={data.date_of_birth}
                      onChange={(e) => setData('date_of_birth', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.date_of_birth && <div className="text-red-500 text-xs mt-1">{errors.date_of_birth}</div>}
                </div>

                {/* Address */}
                <div className="sm:col-span-6">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Contact Address
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      value={data.address}
                      onChange={(e) => setData('address', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                    />
                  </div>
                  {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
                </div>

                {/* Professional Information Section */}
                <div className="sm:col-span-6">
                  <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Professional Information</h3>
                </div>

                {/* Occupation */}
                <div className="sm:col-span-3">
                  <label htmlFor="occupation" className="block text-sm font-medium text-gray-700">
                    Occupation
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="occupation"
                      id="occupation"
                      value={data.occupation}
                      onChange={(e) => setData('occupation', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.occupation && <div className="text-red-500 text-xs mt-1">{errors.occupation}</div>}
                </div>

                {/* Business Sector */}
                <div className="sm:col-span-3">
                  <label htmlFor="business_sector" className="block text-sm font-medium text-gray-700">
                    Business Sector
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="business_sector"
                      id="business_sector"
                      value={data.business_sector}
                      onChange={(e) => setData('business_sector', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.business_sector && <div className="text-red-500 text-xs mt-1">{errors.business_sector}</div>}
                </div>

                {/* Is Public Servant */}
                <div className="sm:col-span-3">
                  <div className="flex items-center mt-5">
                    <input
                      id="is_public_servant"
                      name="is_public_servant"
                      type="checkbox"
                      checked={data.is_public_servant}
                      onChange={(e) => setData('is_public_servant', e.target.checked)}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="is_public_servant" className="ml-2 block text-sm text-gray-700">
                      Is Public Servant
                    </label>
                  </div>
                  {errors.is_public_servant && <div className="text-red-500 text-xs mt-1">{errors.is_public_servant}</div>}
                </div>

                {/* Betting Information Section */}
                <div className="sm:col-span-6">
                  <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Betting Information</h3>
                </div>

                {/* Type of Game */}
                <div className="sm:col-span-3">
                  <label htmlFor="type_of_game" className="block text-sm font-medium text-gray-700">
                    Type of Game
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="type_of_game"
                      id="type_of_game"
                      value={data.type_of_game}
                      onChange={(e) => setData('type_of_game', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.type_of_game && <div className="text-red-500 text-xs mt-1">{errors.type_of_game}</div>}
                </div>

                {/* Tax Information Section */}
                <div className="sm:col-span-6">
                  <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Tax Information</h3>
                </div>

                {/* Local Government */}
                <div className="sm:col-span-3">
                  <label htmlFor="local_government" className="block text-sm font-medium text-gray-700">
                    Local Government
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="local_government"
                      id="local_government"
                      value={data.local_government}
                      onChange={(e) => setData('local_government', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.local_government && <div className="text-red-500 text-xs mt-1">{errors.local_government}</div>}
                </div>

                {/* LCDA */}
                <div className="sm:col-span-3">
                  <label htmlFor="lcda" className="block text-sm font-medium text-gray-700">
                    LCDA
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="lcda"
                      id="lcda"
                      value={data.lcda}
                      onChange={(e) => setData('lcda', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.lcda && <div className="text-red-500 text-xs mt-1">{errors.lcda}</div>}
                </div>

                {/* Preferred Tax Office */}
                <div className="sm:col-span-3">
                  <label htmlFor="preferred_tax_office" className="block text-sm font-medium text-gray-700">
                    Preferred Tax Office
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="preferred_tax_office"
                      id="preferred_tax_office"
                      value={data.preferred_tax_office}
                      onChange={(e) => setData('preferred_tax_office', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.preferred_tax_office && <div className="text-red-500 text-xs mt-1">{errors.preferred_tax_office}</div>}
                </div>

                {/* Status */}
                <div className="sm:col-span-3">
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <div className="mt-1">
                    <select
                      id="status"
                      name="status"
                      value={data.status}
                      onChange={(e) => setData('status', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  {errors.status && <div className="text-red-500 text-xs mt-1">{errors.status}</div>}
                </div>
              </div>

              <div className="pt-5">
                <div className="flex justify-end">
                  <Link
                    href={route('taxpayers.index')}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={processing}
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Update
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
