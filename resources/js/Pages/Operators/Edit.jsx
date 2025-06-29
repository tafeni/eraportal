import React, { useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

export default function Edit({ operator }) {
  const { data, setData, put, processing, errors, reset } = useForm({
    name: operator.name || '',
    license_number: operator.license_number || '',
    address: operator.address || '',
    contact_person: operator.contact_person || '',
    email: operator.email || '',
    phone: operator.phone || '',
    status: operator.status || 'active',
    registration_date: operator.registration_date || new Date().toISOString().substr(0, 10),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('operators.update', operator.id));
  };

  return (
    <MainLayout>
      <Head title={`Edit Operator: ${operator.name}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Edit Operator: {operator.name}</h1>
            <div className="flex space-x-2">
              <Link
                href={route('operators.show', operator.id)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                View Details
              </Link>
              <Link
                href={route('operators.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Operators
              </Link>
            </div>
          </div>

          <div className="bg-white shadow overflow-hidden rounded-md">
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                {/* Operator Name */}
                <div className="sm:col-span-3">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Operator Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                </div>

                {/* License Number */}
                <div className="sm:col-span-3">
                  <label htmlFor="license_number" className="block text-sm font-medium text-gray-700">
                    License Number
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="license_number"
                      id="license_number"
                      value={data.license_number}
                      onChange={(e) => setData('license_number', e.target.value)}
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.license_number && <div className="text-red-500 text-xs mt-1">{errors.license_number}</div>}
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
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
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
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
                </div>

                {/* Contact Person */}
                <div className="sm:col-span-3">
                  <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700">
                    Contact Person
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="contact_person"
                      id="contact_person"
                      value={data.contact_person}
                      onChange={(e) => setData('contact_person', e.target.value)}
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.contact_person && <div className="text-red-500 text-xs mt-1">{errors.contact_person}</div>}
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
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  {errors.status && <div className="text-red-500 text-xs mt-1">{errors.status}</div>}
                </div>

                {/* Registration Date */}
                <div className="sm:col-span-3">
                  <label htmlFor="registration_date" className="block text-sm font-medium text-gray-700">
                    Registration Date
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      name="registration_date"
                      id="registration_date"
                      value={data.registration_date}
                      onChange={(e) => setData('registration_date', e.target.value)}
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.registration_date && <div className="text-red-500 text-xs mt-1">{errors.registration_date}</div>}
                </div>

                {/* Address */}
                <div className="sm:col-span-6">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      value={data.address}
                      onChange={(e) => setData('address', e.target.value)}
                      className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                  {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
                </div>
              </div>

              <div className="pt-5">
                <div className="flex justify-end">
                  <Link
                    href={route('operators.index')}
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
    </MainLayout>
  );
}
