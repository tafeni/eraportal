import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Toaster, toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Eye, Receipt, ArrowLeft, ToggleLeft, ToggleRight } from 'lucide-react';

// Layouts
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

// Utility function for currency formatting
const formatCurrency = (amount) => {
  return amount ? `â‚¦${amount.toLocaleString('en-NG')}` : 'â‚¦0';
};

export default function Index({ revenueCodes, flash }) {
  React.useEffect(() => {
    if (flash?.success) {
      toast.success(flash.success, {
        duration: 4000,
        style: {
          background: '#10B981',
          color: '#fff',
        },
      });
    }
  }, [flash]);

  const handleDelete = (revenueCode) => {
    if (confirm(`Are you sure you want to delete revenue code "${revenueCode.code}"?`)) {
      router.delete(route('revenue-codes.destroy', revenueCode.id));
    }
  };

  const toggleStatus = (revenueCode) => {
    router.patch(route('revenue-codes.update', revenueCode.id), {
      ...revenueCode,
      is_active: !revenueCode.is_active
    });
  };

  return (
    <AuthenticatedLayout>
      <Head title="Revenue Codes Management" />
      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <Link
                    href={route('settings.index')}
                    className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200"
                  >
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                  </Link>
                  <div className="p-2 bg-green-600 rounded-lg">
                    <Receipt className="h-6 w-6 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900">Revenue Codes</h1>
                </div>
                <p className="text-gray-600 text-lg">
                  Manage revenue identification codes for tax calculation and reporting
                </p>
              </div>
              <Link
                href={route('revenue-codes.create')}
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Revenue Code
              </Link>
            </div>
          </div>

          {/* Revenue Codes Table */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 px-8 py-6">
              <h2 className="text-xl font-semibold text-white">All Revenue Codes</h2>
              <p className="text-green-100 mt-1">
                {revenueCodes.data.length} revenue code{revenueCodes.data.length !== 1 ? 's' : ''} found
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {revenueCodes.data.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                        <Receipt className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-lg font-medium">No revenue codes found</p>
                        <p className="text-sm">Get started by creating your first revenue code.</p>
                        <Link
                          href={route('revenue-codes.create')}
                          className="inline-flex items-center mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Revenue Code
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    revenueCodes.data.map((revenueCode) => (
                      <tr key={revenueCode.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{revenueCode.code}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{revenueCode.description}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => toggleStatus(revenueCode)}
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
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(revenueCode.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <Link
                              href={route('revenue-codes.show', revenueCode.id)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded"
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={route('revenue-codes.edit', revenueCode.id)}
                              className="text-green-600 hover:text-green-900 p-1 rounded"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(revenueCode)}
                              className="text-red-600 hover:text-red-900 p-1 rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {revenueCodes.links && revenueCodes.links.length > 3 && (
              <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 flex justify-between sm:hidden">
                    {revenueCodes.prev_page_url && (
                      <Link
                        href={revenueCodes.prev_page_url}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Previous
                      </Link>
                    )}
                    {revenueCodes.next_page_url && (
                      <Link
                        href={revenueCodes.next_page_url}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Next
                      </Link>
                    )}
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{revenueCodes.from}</span> to{' '}
                        <span className="font-medium">{revenueCodes.to}</span> of{' '}
                        <span className="font-medium">{revenueCodes.total}</span> results
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        {revenueCodes.links.map((link, index) => (
                          <Link
                            key={index}
                            href={link.url || '#'}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              link.active
                                ? 'z-10 bg-green-50 border-green-500 text-green-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            } ${index === 0 ? 'rounded-l-md' : ''} ${
                              index === revenueCodes.links.length - 1 ? 'rounded-r-md' : ''
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                          />
                        ))}
                      </nav>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
