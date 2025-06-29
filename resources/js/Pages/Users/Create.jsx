import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

export default function Create({ title }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'user',
    active: true,
    company_name: '',
    license_number: '',
    company_email: '',
    contact_person: '',
    phone: '',
    address: '',
  });

  const [showOperatorFields, setShowOperatorFields] = useState(false);

  useEffect(() => {
    setShowOperatorFields(data.role === 'operator');
  }, [data.role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    post(route('users.store'), {
      onSuccess: () => {
        reset();
        // Show success message or redirect
      },
    });
  };

  return (
    <MainLayout title={title}>
      <Head title={title || "Create User"} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Add New User</h1>
            <Link
              href={route('users.index')}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Back to Users
            </Link>
          </div>

          <div className="bg-white shadow overflow-hidden rounded-md">
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-6">
                  <h2 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">User Account Information</h2>
                </div>
                
                {/* Name */}
                <div className="sm:col-span-6">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                </div>

                {/* Email */}
                <div className="sm:col-span-6">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address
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

                {/* Password */}
                <div className="sm:col-span-3">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="mt-1">
                    <input
                      type="password"
                      name="password"
                      id="password"
                      value={data.password}
                      onChange={(e) => setData('password', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                </div>

                {/* Password Confirmation */}
                <div className="sm:col-span-3">
                  <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                    Confirm Password
                  </label>
                  <div className="mt-1">
                    <input
                      type="password"
                      name="password_confirmation"
                      id="password_confirmation"
                      value={data.password_confirmation}
                      onChange={(e) => setData('password_confirmation', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    />
                  </div>
                  {errors.password_confirmation && <div className="text-red-500 text-xs mt-1">{errors.password_confirmation}</div>}
                </div>

                {/* Role */}
                <div className="sm:col-span-3">
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                    Role
                  </label>
                  <div className="mt-1">
                    <select
                      id="role"
                      name="role"
                      value={data.role}
                      onChange={(e) => setData('role', e.target.value)}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="user">User</option>
                      <option value="operator">Operator</option>
                    </select>
                  </div>
                  {errors.role && <div className="text-red-500 text-xs mt-1">{errors.role}</div>}
                </div>

                {/* Status */}
                <div className="sm:col-span-3">
                  <label htmlFor="active" className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <div className="mt-1">
                    <select
                      id="active"
                      name="active"
                      value={data.active}
                      onChange={(e) => setData('active', e.target.value === 'true')}
                      className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                    >
                      <option value={true}>Active</option>
                      <option value={false}>Inactive</option>
                    </select>
                  </div>
                  {errors.active && <div className="text-red-500 text-xs mt-1">{errors.active}</div>}
                </div>

                {/* Operator Fields - Only shown when role is operator */}
                {showOperatorFields && (
                  <>
                    <div className="sm:col-span-6">
                      <h2 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4 mt-4">Operator Information</h2>
                    </div>
                    
                    {/* Company Name */}
                    <div className="sm:col-span-6">
                      <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                        Company Name
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          name="company_name"
                          id="company_name"
                          value={data.company_name}
                          onChange={(e) => setData('company_name', e.target.value)}
                          className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.company_name && <div className="text-red-500 text-xs mt-1">{errors.company_name}</div>}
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
                          className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.license_number && <div className="text-red-500 text-xs mt-1">{errors.license_number}</div>}
                    </div>

                    {/* Company Email */}
                    <div className="sm:col-span-3">
                      <label htmlFor="company_email" className="block text-sm font-medium text-gray-700">
                        Company Email
                      </label>
                      <div className="mt-1">
                        <input
                          type="email"
                          name="company_email"
                          id="company_email"
                          value={data.company_email}
                          onChange={(e) => setData('company_email', e.target.value)}
                          className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.company_email && <div className="text-red-500 text-xs mt-1">{errors.company_email}</div>}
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
                          className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.contact_person && <div className="text-red-500 text-xs mt-1">{errors.contact_person}</div>}
                    </div>

                    {/* Phone */}
                    <div className="sm:col-span-3">
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                        Phone Number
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

                    {/* Address */}
                    <div className="sm:col-span-6">
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                        Address
                      </label>
                      <div className="mt-1">
                        <textarea
                          name="address"
                          id="address"
                          rows={3}
                          value={data.address}
                          onChange={(e) => setData('address', e.target.value)}
                          className="shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                        />
                      </div>
                      {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
                    </div>
                  </>
                )}
              </div>

              <div className="pt-5">
                <div className="flex justify-end">
                  <Link
                    href={route('users.index')}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={processing}
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Save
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
