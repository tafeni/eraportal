import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Create({ operators, unbilledTransactions }) {
  const [selectedOperator, setSelectedOperator] = useState('');
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [totalTaxAmount, setTotalTaxAmount] = useState(0);

  const { data, setData, post, processing, errors } = useForm({
    operator_id: '',
    period_start: '',
    period_end: '',
    due_date: '',
    transaction_ids: [],
  });

  useEffect(() => {
    if (selectedOperator) {
      const filtered = unbilledTransactions.filter(
        (transaction) => transaction.operator_id.toString() === selectedOperator
      );
      setFilteredTransactions(filtered);
    } else {
      setFilteredTransactions([]);
    }
    setSelectedTransactions([]);
    setTotalTaxAmount(0);
  }, [selectedOperator, unbilledTransactions]);

  const handleOperatorChange = (e) => {
    const operatorId = e.target.value;
    setSelectedOperator(operatorId);
    setData('operator_id', operatorId);
  };

  const handleTransactionSelection = (transactionId, isChecked, taxAmount) => {
    let newSelectedTransactions;

    if (isChecked) {
      newSelectedTransactions = [...selectedTransactions, transactionId];
      setTotalTaxAmount(totalTaxAmount + taxAmount);
    } else {
      newSelectedTransactions = selectedTransactions.filter((id) => id !== transactionId);
      setTotalTaxAmount(totalTaxAmount - taxAmount);
    }

    setSelectedTransactions(newSelectedTransactions);
    setData('transaction_ids', newSelectedTransactions);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allTransactionIds = filteredTransactions.map((transaction) => transaction.id);
      const totalTax = filteredTransactions.reduce((sum, transaction) => sum + transaction.tax_amount, 0);

      setSelectedTransactions(allTransactionIds);
      setData('transaction_ids', allTransactionIds);
      setTotalTaxAmount(totalTax);
    } else {
      setSelectedTransactions([]);
      setData('transaction_ids', []);
      setTotalTaxAmount(0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    post(route('tax-bills.store'));
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }).replace('NGN', 'â‚¦');
  };

  // Calculate earliest and latest transaction dates for the selected transactions
  const calculateDateRange = () => {
    if (selectedTransactions.length === 0) return { earliest: null, latest: null };

    const selectedTransactionObjects = filteredTransactions.filter(t =>
      selectedTransactions.includes(t.id)
    );

    const dates = selectedTransactionObjects.map(t => new Date(t.transaction_date));
    const earliest = new Date(Math.min(...dates));
    const latest = new Date(Math.max(...dates));

    return {
      earliest: earliest.toISOString().split('T')[0],
      latest: latest.toISOString().split('T')[0]
    };
  };

  // Set date range based on selected transactions
  useEffect(() => {
    const { earliest, latest } = calculateDateRange();
    if (earliest && latest) {
      setData('period_start', earliest);
      setData('period_end', latest);

      // Set due date to 30 days after the period end
      const dueDate = new Date(latest);
      dueDate.setDate(dueDate.getDate() + 30);
      setData('due_date', dueDate.toISOString().split('T')[0]);
    }
  }, [selectedTransactions]);

  return (
    <AuthenticatedLayout>
      <Head title="Generate Tax Bill" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Generate New Tax Bill</h1>
            <Link
              href={route('tax-bills.index')}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Back to Tax Bills
            </Link>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <form onSubmit={handleSubmit}>
              <div className="px-4 py-5 sm:px-6 bg-gray-50">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Tax Bill Information</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Select an operator and transactions to include in the tax bill.
                </p>
              </div>

              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  {/* Operator Selection */}
                  <div className="sm:col-span-3">
                    <label htmlFor="operator_id" className="block text-sm font-medium text-gray-700">
                      Operator
                    </label>
                    <div className="mt-1">
                      <select
                        id="operator_id"
                        name="operator_id"
                        value={data.operator_id}
                        onChange={handleOperatorChange}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      >
                        <option value="">Select an operator</option>
                        {operators.map((operator) => (
                          <option key={operator.id} value={operator.id}>
                            {operator.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.operator_id && <div className="text-red-500 text-xs mt-1">{errors.operator_id}</div>}
                  </div>

                  {/* Period Start */}
                  <div className="sm:col-span-3">
                    <label htmlFor="period_start" className="block text-sm font-medium text-gray-700">
                      Period Start
                    </label>
                    <div className="mt-1">
                      <input
                        type="date"
                        name="period_start"
                        id="period_start"
                        value={data.period_start}
                        onChange={(e) => setData('period_start', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                    {errors.period_start && <div className="text-red-500 text-xs mt-1">{errors.period_start}</div>}
                  </div>

                  {/* Period End */}
                  <div className="sm:col-span-3">
                    <label htmlFor="period_end" className="block text-sm font-medium text-gray-700">
                      Period End
                    </label>
                    <div className="mt-1">
                      <input
                        type="date"
                        name="period_end"
                        id="period_end"
                        value={data.period_end}
                        onChange={(e) => setData('period_end', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                    {errors.period_end && <div className="text-red-500 text-xs mt-1">{errors.period_end}</div>}
                  </div>

                  {/* Due Date */}
                  <div className="sm:col-span-3">
                    <label htmlFor="due_date" className="block text-sm font-medium text-gray-700">
                      Due Date
                    </label>
                    <div className="mt-1">
                      <input
                        type="date"
                        name="due_date"
                        id="due_date"
                        value={data.due_date}
                        onChange={(e) => setData('due_date', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      />
                    </div>
                    {errors.due_date && <div className="text-red-500 text-xs mt-1">{errors.due_date}</div>}
                  </div>
                </div>
              </div>

              {/* Transactions Selection */}
              {selectedOperator && (
                <div className="border-t border-gray-200">
                  <div className="px-4 py-5 sm:px-6 bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Select Transactions</h3>
                      <p className="mt-1 max-w-2xl text-sm text-gray-500">
                        Select the transactions to include in this tax bill.
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Total Tax Amount:</div>
                      <div className="text-xl font-bold text-green-600">{formatCurrency(totalTaxAmount)}</div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                onChange={handleSelectAll}
                                checked={selectedTransactions.length === filteredTransactions.length && filteredTransactions.length > 0}
                              />
                              <span className="ml-2">Select All</span>
                            </div>
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Reference
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Taxpayer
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
                        {filteredTransactions.length > 0 ? (
                          filteredTransactions.map((transaction) => (
                            <tr key={transaction.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                  value={transaction.id}
                                  checked={selectedTransactions.includes(transaction.id)}
                                  onChange={(e) => handleTransactionSelection(transaction.id, e.target.checked, transaction.tax_amount)}
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {transaction.transaction_reference}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {transaction.taxpayer ? `${transaction.taxpayer.first_name} ${transaction.taxpayer.last_name}` : 'N/A'}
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
                            <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                              No unbilled transactions found for this operator.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {errors.transaction_ids && (
                    <div className="px-6 py-4 text-red-500 text-sm">{errors.transaction_ids}</div>
                  )}
                </div>
              )}

              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
                <button
                  type="submit"
                  disabled={processing || selectedTransactions.length === 0}
                  className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${
                    selectedTransactions.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'
                  }`}
                >
                  Generate Tax Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
