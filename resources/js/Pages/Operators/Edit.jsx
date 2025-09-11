import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
  Building2,
  Hash,
  Mail,
  Phone,
  User,
  Calendar,
  MapPin,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Eye
} from 'lucide-react';

export default function Edit({ operator }) {
  const { data, setData, put, processing, errors, reset } = useForm({
    CoyRemitterName: operator.CoyRemitterName || '',
    rc_number: operator.rc_number || '',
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
    <AuthenticatedLayout>
      <Head title={`Edit Operator: ${operator.CoyRemitterName}`} />

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header with back button */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <Link
                href={route('operators.index')}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Edit Operator</h1>
                <p className="text-sm text-gray-500 mt-1">{operator.CoyRemitterName}</p>
              </div>
            </div>
            <Link
              href={route('operators.show', operator.id)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Link>
          </div>

          <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-100">
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
              <h2 className="text-lg font-medium text-gray-800">Operator Information</h2>
              <p className="text-sm text-gray-500 mt-1">Update operator details</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-6">
                {/* Corporate Tax Name */}
                <div className="sm:col-span-3">
                  <label htmlFor="CoyRemitterName" className="block text-sm font-medium text-gray-700 mb-1">
                    Corporate Tax Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="CoyRemitterName"
                      id="CoyRemitterName"
                      value={data.CoyRemitterName}
                      onChange={(e) => setData('CoyRemitterName', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.CoyRemitterName
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="Enter company name"
                    />
                  </div>
                  {errors.CoyRemitterName && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.CoyRemitterName}
                    </div>
                  )}
                </div>

                {/* RC Number */}
                <div className="sm:col-span-3">
                  <label htmlFor="rc_number" className="block text-sm font-medium text-gray-700 mb-1">
                    RC Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Hash className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="rc_number"
                      id="rc_number"
                      value={data.rc_number}
                      onChange={(e) => setData('rc_number', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.rc_number
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="Enter RC number"
                    />
                  </div>
                  {errors.rc_number && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.rc_number}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.email
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="company@example.com"
                    />
                  </div>
                  {errors.email && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.email}
                    </div>
                  )}
                </div>

                {/* Phone */}
                <div className="sm:col-span-3">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="phone"
                      id="phone"
                      value={data.phone}
                      onChange={(e) => setData('phone', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.phone
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="+234 XXX XXX XXXX"
                    />
                  </div>
                  {errors.phone && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.phone}
                    </div>
                  )}
                </div>

                {/* Contact Person */}
                <div className="sm:col-span-3">
                  <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="contact_person"
                      id="contact_person"
                      value={data.contact_person}
                      onChange={(e) => setData('contact_person', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.contact_person
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="Full name of contact person"
                    />
                  </div>
                  {errors.contact_person && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.contact_person}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="sm:col-span-3">
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <div className="relative">
                    <select
                      id="status"
                      name="status"
                      value={data.status}
                      onChange={(e) => setData('status', e.target.value)}
                      className={`shadow-sm block w-full sm:text-sm rounded-md py-2 pl-3 pr-10 ${
                        errors.status
                          ? 'border-red-300 text-red-900 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      {data.status === 'active' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                      {data.status === 'inactive' && <XCircle className="h-5 w-5 text-gray-400" />}
                      {data.status === 'suspended' && <AlertCircle className="h-5 w-5 text-amber-500" />}
                    </div>
                  </div>
                  {errors.status && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.status}
                    </div>
                  )}
                </div>

                {/* Registration Date */}
                <div className="sm:col-span-3">
                  <label htmlFor="registration_date" className="block text-sm font-medium text-gray-700 mb-1">
                    Registration Date
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      name="registration_date"
                      id="registration_date"
                      value={data.registration_date}
                      onChange={(e) => setData('registration_date', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.registration_date
                          ? 'border-red-300 text-red-900 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                    />
                  </div>
                  {errors.registration_date && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.registration_date}
                    </div>
                  )}
                </div>

                {/* Address */}
                <div className="sm:col-span-6">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      value={data.address}
                      onChange={(e) => setData('address', e.target.value)}
                      className={`pl-10 shadow-sm block w-full sm:text-sm rounded-md py-2 px-3 ${
                        errors.address
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-green-500 focus:border-green-500'
                      }`}
                      placeholder="Enter full company address"
                    />
                  </div>
                  {errors.address && (
                    <div className="mt-2 flex items-center text-sm text-red-600">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.address}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-8 border-t border-gray-200 mt-8">
                <div className="flex justify-end space-x-3">
                  <Link
                    href={route('operators.index')}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      'Update Operator'
                    )}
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
