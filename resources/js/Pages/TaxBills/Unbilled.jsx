import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

export default function Unbilled({ unbilledTransactions, operators, filters }) {
  const [searchParams, setSearchParams] = useState({
    operator_id: filters.operator_id || '',
    date_from: filters.date_from || '',
    date_to: filters.date_to || '',
  });

  const { get, processing } = useForm();

  const handleSearch = (e) => {
    e.preventDefault();
    get(route('tax-bills.unbilled', searchParams));
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }).replace('NGN', '₦');
  };

  // Calculate totals
  const totalWinnings = unbilledTransactions.reduce((sum, t) => sum + t.winning_amount, 0);
  const totalTax = unbilledTransactions.reduce((sum, t) => sum + t.tax_amount, 0);
  const transactionCount = unbilledTransactions.length;

  // Group transactions by operator
  const groupedByOperator = unbilledTransactions.reduce((acc, transaction) => {
    const operatorId = transaction.operator_id;
    if (!acc[operatorId]) {
      acc[operatorId] = {
        operator: transaction.operator,
        transactions: [],
        totalTax: 0,
        totalWinnings: 0,
        count: 0,
      };
    }
    
    acc[operatorId].transactions.push(transaction);
    acc[operatorId].totalTax += transaction.tax_amount;
    acc[operatorId].totalWinnings += transaction.winning_amount;
    acc[operatorId].count += 1;
    
    return acc;
  }, {});

  return (
    <MainLayout>
      <Head title="Unbilled Transactions" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Unbilled Transactions</h1>
            <div className="flex space-x-2">
              <Link
                href={route('tax-bills.create')}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-md hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Generate New Tax Bill
              </Link>
              <Link
                href={route('tax-bills.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Tax Bills
              </Link>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-md shadow-sm p-4 mb-6">
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="operator_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Operator
                </label>
                <select
                  id="operator_id"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                  value={searchParams.operator_id}
                  onChange={(e) => setSearchParams({ ...searchParams, operator_id: e.target.value })}
                >
                  <option value="">All Operators</option>
                  {operators.map((operator) => (
                    <option key={operator.id} value={operator.id}>
                      {operator.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label htmlFor="date_from" className="block text-sm font-medium text-gray-700 mb-1">
                  Date From
                </label>
                <input
                  type="date"
                  id="date_from"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                  value={searchParams.date_from}
                  onChange={(e) => setSearchParams({ ...searchParams, date_from: e.target.value })}
                />
              </div>
              
              <div>
                <label htmlFor="date_to" className="block text-sm font-medium text-gray-700 mb-1">
                  Date To
                </label>
                <input
                  type="date"
                  id="date_to"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                  value={searchParams.date_to}
                  onChange={(e) => setSearchParams({ ...searchParams, date_to: e.target.value })}
                />
              </div>
              
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-6">
            {/* Total Unbilled Transactions */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Unbilled Transactions</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{transactionCount}</dd>
              </div>
            </div>

            {/* Total Winnings */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Winnings</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{formatCurrency(totalWinnings)}</dd>
              </div>
            </div>

            {/* Total Tax */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Tax Due</dt>
                <dd className="mt-1 text-3xl font-semibold text-green-600">{formatCurrency(totalTax)}</dd>
              </div>
            </div>
          </div>

          {/* Operator Summary */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Operator Summary</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Unbilled transactions by operator.</p>
            </div>
            <div className="border-t border-gray-200">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Operator
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transactions
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Winnings
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Tax Due
                      </th>
                      <th scope="col" className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Object.values(groupedByOperator).length > 0 ? (
                      Object.values(groupedByOperator).map((group) => (
                        <tr key={group.operator.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{group.operator.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{group.count}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{formatCurrency(group.totalWinnings)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-green-600">{formatCurrency(group.totalTax)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Link
                              href={route('tax-bills.create', { operator_id: group.operator.id })}
                              className="text-green-600 hover:text-green-900"
                            >
                              Generate Bill
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                          No unbilled transactions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Unbilled Transactions</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                These transactions have not been included in any tax bill yet.
              </p>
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
                        Taxpayer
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
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {unbilledTransactions.length > 0 ? (
                      unbilledTransactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {transaction.transaction_reference}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.operator ? transaction.operator.name : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.taxpayer ? (
                              <Link href={route('taxpayers.show', transaction.taxpayer.id)} className="text-green-600 hover:text-green-900">
                                {transaction.taxpayer.first_name} {transaction.taxpayer.last_name}
                              </Link>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatCurrency(transaction.bet_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatCurrency(transaction.winning_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatCurrency(transaction.tax_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(transaction.transaction_date).toLocaleDateString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                          No unbilled transactions found.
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
