import React, { useState } from 'react';
import { Head, usePage, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

export default function Index({ transactions, operators, filters }) {
  // Add default values to prevent undefined errors
  transactions = transactions || { data: [], links: {}, meta: { total: 0 } };
  operators = operators || [];
  filters = filters || {};
  
  // Get flash messages
  const { flash } = usePage().props;
  
  // State for import modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [showErrorDetails, setShowErrorDetails] = useState(false);
  
  // Get error summary from flash if available
  const errorSummary = flash && flash.errorSummary ? flash.errorSummary : [];
  const importErrors = flash && flash.importErrors ? flash.importErrors : [];
  
  // Form for import
  const { data, setData, post, processing, errors, reset } = useForm({
    csv_file: null,
  });
  
  const handleImport = (e) => {
    e.preventDefault();
    post(route('transactions.import'), {
      onSuccess: () => {
        setShowImportModal(false);
        reset();
      },
      onError: () => {
        // Keep the modal open to show errors
        setShowErrorDetails(true);
      }
    });
  };
  
  // Helper function to format currency
  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '₦0.00';
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })
      .format(amount)
      .replace('NGN', '₦');
  };

  // Add alert component for displaying messages
  const Alert = ({ type, message }) => {
    const bgColor = {
      success: 'bg-green-50 border-green-400 text-green-800',
      error: 'bg-red-50 border-red-400 text-red-800',
      warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
    }[type] || 'bg-blue-50 border-blue-400 text-blue-800';

    return (
      <div className={`p-4 mb-4 border-l-4 ${bgColor}`} role="alert">
        <p>{message}</p>
      </div>
    );
  };

  return (
    <MainLayout title="Transactions">
      <Head title="Transactions" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Flash Messages */}
          {flash && flash.success && <Alert type="success" message={flash.success} />}
          {flash && flash.error && <Alert type="error" message={flash.error} />}
          {flash && flash.warning && <Alert type="warning" message={flash.warning} />}
          
          {/* Error Summary Display */}
          {errorSummary && errorSummary.length > 0 && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    CSV Import Errors
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {errorSummary.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowImportModal(true)}
                      className="text-sm font-medium text-red-600 hover:text-red-500"
                    >
                      Try again with corrected CSV
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Transactions</h1>
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-md hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Import Transactions
            </button>
          </div>

          {/* Import Modal */}
          {showImportModal && (
            <div className="fixed inset-0 z-10 overflow-y-auto">
              <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowImportModal(false)}></div>
                <span className="hidden sm:inline-block sm:h-screen sm:align-middle" aria-hidden="true">&#8203;</span>
                <div className="inline-block transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:align-middle">
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">Import Transactions</h3>
                        <div className="mt-2">
                          <p className="text-sm text-gray-500">
                            Upload a CSV file with transactions. The file must have the following columns:
                          </p>
                          <ul className="list-disc pl-5 text-sm text-gray-500 mt-2">
                            <li>operator_license (required)</li>
                            <li>tax_id (required)</li>
                            <li>transaction_reference (required)</li>
                            <li>bet_amount (required)</li>
                            <li>winning_amount (required)</li>
                            <li>transaction_date (required, format: YYYY-MM-DD)</li>
                            <li>punter_full_name (optional)</li>
                            <li>punter_bvn (optional)</li>
                            <li>punter_nin (optional)</li>
                            <li>punter_email (optional)</li>
                            <li>punter_telephone (optional)</li>
                            <li>punter_gender (optional)</li>
                            <li>punter_contact_address (optional)</li>
                          </ul>
                          <div className="mt-4">
                            <a href="/sample_transactions.csv" download className="text-sm text-blue-600 hover:text-blue-500">
                              Download sample CSV
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                    <form onSubmit={handleImport} className="mt-4">
                      <div className="mb-4">
                        <label htmlFor="file" className="block text-sm font-medium text-gray-700">
                          CSV File
                        </label>
                        <input
                          type="file"
                          id="file"
                          name="file"
                          accept=".csv"
                          onChange={(e) => setData('csv_file', e.target.files[0])}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          required
                        />
                        {errors.csv_file && <p className="mt-1 text-sm text-red-600">{errors.csv_file}</p>}
                      </div>
                      <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                        <button
                          type="submit"
                          disabled={processing}
                          className="inline-flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                          {processing ? 'Uploading...' : 'Upload'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowImportModal(false);
                            setShowErrorDetails(false);
                            reset();
                          }}
                          className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                      
                      {/* Error Details Section */}
                      {(showErrorDetails || Object.keys(errors).length > 0) && (
                        <div className="mt-4 p-4 bg-red-50 rounded-md">
                          <h4 className="text-sm font-medium text-red-700">Error Details:</h4>
                          <ul className="list-disc pl-5 text-sm text-red-600 mt-2">
                            {Object.keys(errors).map((key) => (
                              <li key={key}>{errors[key]}</li>
                            ))}
                          </ul>
                          
                          {/* Common CSV Import Issues */}
                          <div className="mt-4">
                            <h5 className="text-sm font-medium text-red-700">Common CSV Import Issues:</h5>
                            <ul className="list-disc pl-5 text-sm text-red-600 mt-1">
                              <li>Date format should be YYYY-MM-DD (e.g., 2025-06-22)</li>
                              <li>Operator license must exist in the system (e.g., LIC001 to LIC010)</li>
                              <li>All required columns must be present and have values</li>
                              <li>Numeric fields (bet_amount, winning_amount) must contain valid numbers</li>
                            </ul>
                          </div>
                        </div>
                      )}
                      
                      {/* Detailed Error List */}
                      {importErrors && importErrors.length > 0 && (
                        <div className="mt-4 max-h-60 overflow-y-auto p-4 bg-red-50 rounded-md">
                          <h4 className="text-sm font-medium text-red-700">Row-by-Row Errors:</h4>
                          <ul className="list-disc pl-5 text-sm text-red-600 mt-2">
                            {importErrors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Transactions Table */}
          <div className="bg-white rounded-md shadow overflow-hidden">
            <div className="px-4 py-5 sm:px-6 bg-gradient-to-r from-green-700 to-green-900">
              <h2 className="text-lg leading-6 font-medium text-white">Transaction Records</h2>
              <p className="mt-1 max-w-2xl text-sm text-green-100">
                View and manage betting transaction records with detailed taxpayer information
              </p>
            </div>
            
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reference
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Operator
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Punter Details
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Contact Info
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Game Type
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.data && transactions.data.length > 0 ? (
                      transactions.data.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{transaction.transaction_reference}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {transaction.operator?.name || 'Unknown Operator'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              {transaction.punter_full_name || 
                                (transaction.taxpayer ? 
                                  `${transaction.taxpayer.first_name} ${transaction.taxpayer.last_name}` : 
                                  'Unknown Punter')}
                            </div>
                            <div className="text-xs text-gray-500 space-y-1">
                              <div>Tax ID: {transaction.taxpayer?.tax_id || 'N/A'}</div>
                              {(transaction.punter_bvn || transaction.taxpayer?.bvn) && 
                                <div>BVN: {transaction.punter_bvn || transaction.taxpayer.bvn}</div>}
                              {(transaction.punter_nin || transaction.taxpayer?.nin) && 
                                <div>NIN: {transaction.punter_nin || transaction.taxpayer.nin}</div>}
                              {(transaction.punter_gender || transaction.taxpayer?.gender) && 
                                <div>Gender: {transaction.punter_gender || transaction.taxpayer.gender}</div>}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs text-gray-500 space-y-1">
                              {(transaction.punter_email || transaction.taxpayer?.email) && 
                                <div>Email: {transaction.punter_email || transaction.taxpayer.email}</div>}
                              {(transaction.punter_telephone || transaction.taxpayer?.phone) && 
                                <div>Phone: {transaction.punter_telephone || transaction.taxpayer.phone}</div>}
                              {transaction.punter_contact_address && 
                                <div>Address: {transaction.punter_contact_address}</div>}
                              {!transaction.punter_contact_address && transaction.taxpayer?.local_government && 
                                <div>LGA: {transaction.taxpayer.local_government}</div>}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {transaction.taxpayer?.type_of_game || 'N/A'}
                            </div>
                            {transaction.taxpayer?.business_sector && (
                              <div className="text-xs text-gray-500">
                                Sector: {transaction.taxpayer.business_sector}
                              </div>
                            )}
                            {transaction.taxpayer?.is_public_servant && (
                              <div className="text-xs text-green-600 font-medium">
                                Public Servant
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {formatCurrency(transaction.winning_amount)}
                            </div>
                            <div className="text-xs text-gray-500">
                              Tax: {formatCurrency(transaction.tax_amount)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">
                              {transaction.transaction_date ? 
                                new Date(transaction.transaction_date).toLocaleDateString() : 
                                'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              transaction.status === 'billed' ? 'bg-blue-100 text-blue-800' : 
                              transaction.status === 'paid' ? 'bg-green-100 text-green-800' : 
                              transaction.status === 'cancelled' ? 'bg-red-100 text-red-800' : 
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {transaction.status || 'unbilled'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Link href={route('transactions.show', transaction.id)} className="text-green-600 hover:text-green-900">
                              View
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="px-6 py-4 text-center text-sm text-gray-500">
                          No transactions found. Import transactions to get started.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
