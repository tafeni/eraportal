import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Edit({ transaction, operators, taxpayers }) {
  const { data, setData, put, processing, errors } = useForm({
    operator_id: transaction.operator_id || '',
    taxpayer_id: transaction.taxpayer_id || '',
    transaction_reference: transaction.transaction_reference || '',
    transaction_date: transaction.transaction_date || '',
    bet_amount: transaction.bet_amount || '',
    winning_amount: transaction.winning_amount || '',
    tax_rate: transaction.tax_rate || 5,
    tax_amount: transaction.tax_amount || '',
    game_type: transaction.game_type || '',
    game_id: transaction.game_id || '',
    notes: transaction.notes || '',
    status: transaction.status || 'unbilled',
  });

  // Calculate tax amount when winning amount or tax rate changes
  useEffect(() => {
    if (data.winning_amount && data.tax_rate) {
      const taxAmount = (parseFloat(data.winning_amount) * parseFloat(data.tax_rate)) / 100;
      setData('tax_amount', taxAmount.toFixed(2));
    }
  }, [data.winning_amount, data.tax_rate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('transactions.update', transaction.id));
  };

  const handleWinningAmountChange = (e) => {
    const value = e.target.value;
    setData('winning_amount', value);
  };

  const handleTaxRateChange = (e) => {
    const value = e.target.value;
    setData('tax_rate', value);
  };

  // Determine if transaction is editable (only unbilled transactions can be fully edited)
  const isFullyEditable = transaction.status === 'unbilled';

  return (
    <AuthenticatedLayout>
      <Head title={`Edit Transaction: ${transaction.transaction_reference}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Edit Transaction: {transaction.transaction_reference}</h1>
            <div className="flex space-x-2">
              <Link
                href={route('transactions.show', transaction.id)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                View Details
              </Link>
              <Link
                href={route('transactions.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Transactions
              </Link>
            </div>
          </div>

          {!isFullyEditable && (
            <div className="rounded-md bg-yellow-50 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">Limited Editing</h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>
                      This transaction has already been {transaction.status === 'billed' ? 'included in a tax bill' : 'processed'}.
                      Only certain fields can be edited.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 bg-gray-50">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Transaction Information</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Edit the details of this transaction.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  {/* Operator */}
                  <div className="sm:col-span-3">
                    <label htmlFor="operator_id" className="block text-sm font-medium text-gray-700">
                      Operator *
                    </label>
                    <div className="mt-1">
                      <select
                        id="operator_id"
                        name="operator_id"
                        value={data.operator_id}
                        onChange={(e) => setData('operator_id', e.target.value)}
                        className={`shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        required
                        disabled={!isFullyEditable}
                      >
                        <option value="">Select an operator</option>
                        {operators.map((operator) => (
                          <option key={operator.id} value={operator.id}>
                            {operator.CoyRemitterName}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.operator_id && <div className="text-red-500 text-xs mt-1">{errors.operator_id}</div>}
                  </div>

                  {/* Taxpayer */}
                  <div className="sm:col-span-3">
                    <label htmlFor="taxpayer_id" className="block text-sm font-medium text-gray-700">
                      Taxpayer *
                    </label>
                    <div className="mt-1">
                      <select
                        id="taxpayer_id"
                        name="taxpayer_id"
                        value={data.taxpayer_id}
                        onChange={(e) => setData('taxpayer_id', e.target.value)}
                        className={`shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        required
                        disabled={!isFullyEditable}
                      >
                        <option value="">Select a taxpayer</option>
                        {taxpayers.map((taxpayer) => (
                          <option key={taxpayer.id} value={taxpayer.id}>
                            {taxpayer.first_name} {taxpayer.last_name} ({taxpayer.taxpayer_id})
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.taxpayer_id && <div className="text-red-500 text-xs mt-1">{errors.taxpayer_id}</div>}
                  </div>

                  {/* Transaction Reference */}
                  <div className="sm:col-span-3">
                    <label htmlFor="transaction_reference" className="block text-sm font-medium text-gray-700">
                      Transaction Reference *
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="transaction_reference"
                        id="transaction_reference"
                        value={data.transaction_reference}
                        onChange={(e) => setData('transaction_reference', e.target.value)}
                        className={`shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        required
                        readOnly={!isFullyEditable}
                      />
                    </div>
                    {errors.transaction_reference && <div className="text-red-500 text-xs mt-1">{errors.transaction_reference}</div>}
                  </div>

                  {/* Transaction Date */}
                  <div className="sm:col-span-3">
                    <label htmlFor="transaction_date" className="block text-sm font-medium text-gray-700">
                      Transaction Date *
                    </label>
                    <div className="mt-1">
                      <input
                        type="date"
                        name="transaction_date"
                        id="transaction_date"
                        value={data.transaction_date}
                        onChange={(e) => setData('transaction_date', e.target.value)}
                        className={`shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        required
                        readOnly={!isFullyEditable}
                      />
                    </div>
                    {errors.transaction_date && <div className="text-red-500 text-xs mt-1">{errors.transaction_date}</div>}
                  </div>

                  {/* Bet Amount */}
                  <div className="sm:col-span-2">
                    <label htmlFor="bet_amount" className="block text-sm font-medium text-gray-700">
                      Bet Amount *
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">â‚¦</span>
                      </div>
                      <input
                        type="number"
                        name="bet_amount"
                        id="bet_amount"
                        value={data.bet_amount}
                        onChange={(e) => setData('bet_amount', e.target.value)}
                        className={`focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        required
                        readOnly={!isFullyEditable}
                      />
                    </div>
                    {errors.bet_amount && <div className="text-red-500 text-xs mt-1">{errors.bet_amount}</div>}
                  </div>

                  {/* Winning Amount */}
                  <div className="sm:col-span-2">
                    <label htmlFor="winning_amount" className="block text-sm font-medium text-gray-700">
                      Winning Amount *
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">â‚¦</span>
                      </div>
                      <input
                        type="number"
                        name="winning_amount"
                        id="winning_amount"
                        value={data.winning_amount}
                        onChange={handleWinningAmountChange}
                        className={`focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        required
                        readOnly={!isFullyEditable}
                      />
                    </div>
                    {errors.winning_amount && <div className="text-red-500 text-xs mt-1">{errors.winning_amount}</div>}
                  </div>

                  {/* Tax Rate */}
                  <div className="sm:col-span-1">
                    <label htmlFor="tax_rate" className="block text-sm font-medium text-gray-700">
                      Tax Rate (%) *
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <input
                        type="number"
                        name="tax_rate"
                        id="tax_rate"
                        value={data.tax_rate}
                        onChange={handleTaxRateChange}
                        className={`focus:ring-green-500 focus:border-green-500 block w-full pr-8 sm:text-sm border-gray-300 rounded-md ${!isFullyEditable ? 'bg-gray-100' : ''}`}
                        placeholder="5"
                        step="0.01"
                        min="0"
                        max="100"
                        required
                        readOnly={!isFullyEditable}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">%</span>
                      </div>
                    </div>
                    {errors.tax_rate && <div className="text-red-500 text-xs mt-1">{errors.tax_rate}</div>}
                  </div>

                  {/* Tax Amount (Calculated) */}
                  <div className="sm:col-span-1">
                    <label htmlFor="tax_amount" className="block text-sm font-medium text-gray-700">
                      Tax Amount
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">â‚¦</span>
                      </div>
                      <input
                        type="number"
                        name="tax_amount"
                        id="tax_amount"
                        value={data.tax_amount}
                        readOnly
                        className="bg-gray-50 focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                        placeholder="0.00"
                      />
                    </div>
                    {errors.tax_amount && <div className="text-red-500 text-xs mt-1">{errors.tax_amount}</div>}
                  </div>

                  {/* Game Type */}
                  <div className="sm:col-span-3">
                    <label htmlFor="game_type" className="block text-sm font-medium text-gray-700">
                      Game Type
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="game_type"
                        id="game_type"
                        value={data.game_type}
                        onChange={(e) => setData('game_type', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="e.g. Sports Betting, Casino, Lottery"
                      />
                    </div>
                    {errors.game_type && <div className="text-red-500 text-xs mt-1">{errors.game_type}</div>}
                  </div>

                  {/* Game ID */}
                  <div className="sm:col-span-3">
                    <label htmlFor="game_id" className="block text-sm font-medium text-gray-700">
                      Game ID
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="game_id"
                        id="game_id"
                        value={data.game_id}
                        onChange={(e) => setData('game_id', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Game or bet identifier"
                      />
                    </div>
                    {errors.game_id && <div className="text-red-500 text-xs mt-1">{errors.game_id}</div>}
                  </div>

                  {/* Status - Only shown if transaction is already billed */}
                  {!isFullyEditable && (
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
                          <option value="unbilled">Unbilled</option>
                          <option value="billed">Billed</option>
                          <option value="paid">Paid</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      {errors.status && <div className="text-red-500 text-xs mt-1">{errors.status}</div>}
                    </div>
                  )}

                  {/* Notes */}
                  <div className="sm:col-span-6">
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                      Notes
                    </label>
                    <div className="mt-1">
                      <textarea
                        id="notes"
                        name="notes"
                        rows={3}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Any additional information about this transaction"
                      />
                    </div>
                    {errors.notes && <div className="text-red-500 text-xs mt-1">{errors.notes}</div>}
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
                <Link
                  href={route('transactions.show', transaction.id)}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 mr-3"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={processing}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  {processing ? 'Saving...' : 'Update Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
