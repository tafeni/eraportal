import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Trash2, Receipt, Calendar, ToggleLeft, ToggleRight } from 'lucide-react';

// Layouts
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// Utility function for currency formatting
const formatCurrency = (amount) => {
  return amount ? `â‚¦${amount.toLocaleString('en-NG')}` : 'â‚¦0';
};

export default function Show({ revenueCode }) {
  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete revenue code "${revenueCode.code}"?`)) {
      router.delete(route('revenue-codes.destroy', revenueCode.id));
    }
  };

  const toggleStatus = () => {
    router.patch(route('revenue-codes.update', revenueCode.id), {
      ...revenueCode,
      is_active: !revenueCode.is_active
    });
  };

  return (
    <AuthenticatedLayout>
      <Head title={`Revenue Code - ${revenueCode.code}`} />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <Link
                    href={route('revenue-codes.index')}
                    className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200"
                  >
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                  </Link>
                  <div className="p-2 bg-green-600 rounded-lg">
                    <Receipt className="h-6 w-6 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900">Revenue Code Details</h1>
                </div>
                <p className="text-gray-600 text-lg">
                  Viewing details for revenue code: <span className="font-semibold">{revenueCode.code}</span>
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Link
                  href={route('revenue-codes.edit', revenueCode.id)}
                  className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            </div>
          </div>

          {/* Details Card */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">{revenueCode.code}</h2>
                  <p className="text-green-100 mt-1">Revenue Code Information</p>
                </div>
                <button
                  onClick={toggleStatus}
                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${
                    revenueCode.is_active
                      ? 'bg-white/20 text-white hover:bg-white/30'
                      : 'bg-red-500/20 text-red-100 hover:bg-red-500/30'
                  }`}
                >
                  {revenueCode.is_active ? (
                    <>
                      <ToggleRight className="h-4 w-4 mr-1" />
                      Active
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-4 w-4 mr-1" />
                      Inactive
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Revenue Code
                        </label>
                        <p className="text-lg font-semibold text-gray-900">{revenueCode.code}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Status
                        </label>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            revenueCode.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {revenueCode.is_active ? (
                            <>
                              <ToggleRight className="h-3 w-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="h-3 w-3 mr-1" />
                              Inactive
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Timestamps</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Created At
                        </label>
                        <div className="flex items-center text-gray-900">
                          <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                          {new Date(revenueCode.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Last Updated
                        </label>
                        <div className="flex items-center text-gray-900">
                          <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                          {new Date(revenueCode.updated_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Description
                  </label>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-900 whitespace-pre-wrap">{revenueCode.description}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="bg-gray-50 px-8 py-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <Link
                  href={route('revenue-codes.index')}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Revenue Codes
                </Link>
                <div className="flex items-center space-x-3">
                  <Link
                    href={route('revenue-codes.edit', revenueCode.id)}
                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Revenue Code
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
