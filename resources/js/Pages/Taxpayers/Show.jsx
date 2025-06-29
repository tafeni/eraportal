import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

export default function Show({ taxpayer, stats }) {
  return (
    <MainLayout>
      <Head title={`Taxpayer: ${taxpayer.first_name} ${taxpayer.last_name}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">
              Taxpayer: {taxpayer.first_name} {taxpayer.last_name}
            </h1>
            <div className="flex space-x-2">
              <Link
                href={route('taxpayers.edit', taxpayer.id)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Edit
              </Link>
              <Link
                href={route('taxpayers.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Taxpayers
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            {/* Total Winnings */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Winnings</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">₦{stats.totalWinnings}</dd>
              </div>
            </div>

            {/* Total Tax Paid */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Tax Paid</dt>
                <dd className="mt-1 text-3xl font-semibold text-green-600">₦{stats.totalTaxPaid}</dd>
              </div>
            </div>

            {/* Total Transactions */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Transactions</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalTransactions}</dd>
              </div>
            </div>

            {/* Last Transaction */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Last Transaction</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                  {stats.lastTransactionDate ? new Date(stats.lastTransactionDate).toLocaleDateString() : 'N/A'}
                </dd>
              </div>
            </div>
          </div>

          {/* Taxpayer ID Card */}
          <div className="bg-gradient-to-r from-green-500 to-green-700 shadow-lg rounded-lg overflow-hidden mb-6">
            <div className="px-6 py-8 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold mb-1">Taxpayer ID Card</h3>
                  <p className="text-green-100 text-sm mb-4">Government of Nigeria</p>
                  
                  <div className="text-3xl font-bold mb-6">{taxpayer.tax_id}</div>
                  
                  <div className="mb-1">
                    <span className="text-green-200 text-sm">Name:</span>
                    <span className="ml-2 font-semibold">{taxpayer.first_name} {taxpayer.last_name}</span>
                  </div>
                  
                  <div className="mb-1">
                    <span className="text-green-200 text-sm">Registration Date:</span>
                    <span className="ml-2">{new Date(taxpayer.registration_date).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="mb-1">
                    <span className="text-green-200 text-sm">Status:</span>
                    <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-white text-green-800">
                      {taxpayer.status}
                    </span>
                  </div>
                </div>
                
                <div className="bg-white p-3 rounded-lg">
                  {/* This would be a QR code in a real implementation */}
                  <div className="w-24 h-24 bg-gray-800 flex items-center justify-center text-white text-xs text-center">
                    QR Code for<br />{taxpayer.tax_id}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Taxpayer Details */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Taxpayer Information</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and contact information.</p>
            </div>
            <div className="border-t border-gray-200">
              <dl>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Full name</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {taxpayer.first_name} {taxpayer.last_name}
                  </dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Email address</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{taxpayer.email}</dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Phone number</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{taxpayer.phone || 'N/A'}</dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Date of birth</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {taxpayer.date_of_birth ? new Date(taxpayer.date_of_birth).toLocaleDateString() : 'N/A'}
                  </dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Address</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{taxpayer.address || 'N/A'}</dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Registration date</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {new Date(taxpayer.registration_date).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Transactions</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Latest betting transactions and tax payments.</p>
              </div>
              <Link
                href={route('transactions.index', { taxpayer_id: taxpayer.id })}
                className="text-sm text-green-600 hover:text-green-900"
              >
                View All
              </Link>
            </div>
            <div className="border-t border-gray-200">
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
                        Bet Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Winning Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tax Amount
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {taxpayer.transactions && taxpayer.transactions.length > 0 ? (
                      taxpayer.transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {transaction.transaction_reference}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.operator ? transaction.operator.name : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ₦{transaction.bet_amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ₦{transaction.winning_amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ₦{transaction.tax_amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(transaction.transaction_date).toLocaleString()}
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
                        <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                          No transactions found.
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
