import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Edit({ taxBill }) {
  const { data, setData, put, processing, errors } = useForm({
    due_date: taxBill.due_date || '',
    status: taxBill.status || 'pending',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('tax-bills.update', taxBill.id));
  };

  return (
    <AuthenticatedLayout>
      <Head title={`Edit Tax Bill: ${taxBill.bill_reference}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Edit Tax Bill: {taxBill.bill_reference}</h1>
            <div className="flex space-x-2">
              <Link
                href={route('tax-bills.show', taxBill.id)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                View Details
              </Link>
              <Link
                href={route('tax-bills.index')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Back to Tax Bills
              </Link>
            </div>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 bg-gray-50">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Tax Bill Information</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Edit tax bill details. Note that you can only edit due date and status for pending bills.
              </p>
            </div>

            <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                {/* Bill Reference (Read-only) */}
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Bill Reference
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      value={taxBill.bill_reference}
                      readOnly
                      className="bg-gray-50 shadow-sm block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Operator (Read-only) */}
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Operator
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      value={taxBill.operator ? taxBill.operator.name : 'N/A'}
                      readOnly
                      className="bg-gray-50 shadow-sm block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Period Start (Read-only) */}
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Period Start
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      value={taxBill.period_start}
                      readOnly
                      className="bg-gray-50 shadow-sm block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Period End (Read-only) */}
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Period End
                  </label>
                  <div className="mt-1">
                    <input
                      type="date"
                      value={taxBill.period_end}
                      readOnly
                      className="bg-gray-50 shadow-sm block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Total Amount (Read-only) */}
                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Total Amount
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      value={`â‚¦${taxBill.total_amount.toLocaleString()}`}
                      readOnly
                      className="bg-gray-50 shadow-sm block w-full sm:text-sm border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                {/* Due Date (Editable) */}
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

                {/* Status (Editable) */}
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
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  {errors.status && <div className="text-red-500 text-xs mt-1">{errors.status}</div>}
                </div>

                {/* Payment Details (Only visible/required if status is 'paid') */}
                {data.status === 'paid' && (
                  <>
                    <div className="sm:col-span-3">
                      <label htmlFor="payment_date" className="block text-sm font-medium text-gray-700">
                        Payment Date
                      </label>
                      <div className="mt-1">
                        <input
                          type="date"
                          name="payment_date"
                          id="payment_date"
                          value={data.payment_date || new Date().toISOString().split('T')[0]}
                          onChange={(e) => setData('payment_date', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                      {errors.payment_date && <div className="text-red-500 text-xs mt-1">{errors.payment_date}</div>}
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="payment_reference" className="block text-sm font-medium text-gray-700">
                        Payment Reference
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          name="payment_reference"
                          id="payment_reference"
                          value={data.payment_reference || ''}
                          onChange={(e) => setData('payment_reference', e.target.value)}
                          placeholder="Enter payment reference number"
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                      {errors.payment_reference && <div className="text-red-500 text-xs mt-1">{errors.payment_reference}</div>}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
              <Link
                href={route('tax-bills.show', taxBill.id)}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 mr-3"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={processing}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
