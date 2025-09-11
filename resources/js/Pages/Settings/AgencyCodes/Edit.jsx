import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, Building2 } from 'lucide-react';

// Layouts
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Edit({ agencyCode }) {
  const { data, setData, put, processing, errors } = useForm({
    code: agencyCode.code || '',
    description: agencyCode.description || '',
    is_active: agencyCode.is_active ?? true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('agency-codes.update', agencyCode.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title={`Edit Agency Code - ${agencyCode.code}`} />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <Link
                href={route('agency-codes.index')}
                className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div className="p-2 bg-purple-600 rounded-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Agency Code</h1>
            </div>
            <p className="text-gray-600 text-lg">
              Update the details for agency code: <span className="font-semibold">{agencyCode.code}</span>
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 px-8 py-6">
              <h2 className="text-xl font-semibold text-white">Agency Code Information</h2>
              <p className="text-purple-100 mt-1">Update the details for this agency code</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                      Agency Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="code"
                      id="code"
                      value={data.code}
                      onChange={(e) => setData('code', e.target.value)}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 text-sm"
                      placeholder="e.g., AGY001"
                      required
                    />
                    {errors.code && (
                      <p className="text-red-600 text-xs mt-1">{errors.code}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="is_active" className="block text-sm font-medium text-gray-700">
                      Status
                    </label>
                    <select
                      name="is_active"
                      id="is_active"
                      value={data.is_active}
                      onChange={(e) => setData('is_active', e.target.value === 'true')}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 text-sm"
                    >
                      <option value={true}>Active</option>
                      <option value={false}>Inactive</option>
                    </select>
                    {errors.is_active && (
                      <p className="text-red-600 text-xs mt-1">{errors.is_active}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    id="description"
                    rows={4}
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200 text-sm"
                    placeholder="Enter a detailed description of this agency code..."
                    required
                  />
                  {errors.description && (
                    <p className="text-red-600 text-xs mt-1">{errors.description}</p>
                  )}
                </div>
              </div>

              {/* Form Footer */}
              <div className="bg-gray-50 px-8 py-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Link
                      href={route('agency-codes.index')}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                    >
                      Cancel
                    </Link>
                    <Link
                      href={route('agency-codes.show', agencyCode.id)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                    >
                      View Details
                    </Link>
                  </div>
                  <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {processing ? 'Updating...' : 'Update Agency Code'}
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
