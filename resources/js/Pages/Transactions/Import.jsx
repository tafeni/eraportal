import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Import({ operators }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { data, setData, post, processing, errors, reset, progress } = useForm({
    operator_id: '',
    file: null,
    column_mapping: {
      transaction_reference: 'transaction_reference',
      transaction_date: 'transaction_date',
      taxpayer_id: 'taxpayer_id',
      first_name: 'first_name',
      last_name: 'last_name',
      bet_amount: 'bet_amount',
      winning_amount: 'winning_amount',
      tax_rate: 'tax_rate',
      game_type: 'game_type',
      game_id: 'game_id',
    },
    has_header: true,
    date_format: 'Y-m-d',
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setData('file', file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsUploading(true);

    post(route('transactions.import.store'), {
      onProgress: (progress) => {
        setUploadProgress(progress.percentage);
      },
      onSuccess: () => {
        setIsUploading(false);
        setUploadProgress(0);
      },
      onError: () => {
        setIsUploading(false);
        setUploadProgress(0);
      },
    });
  };

  const handleColumnMappingChange = (field, value) => {
    setData('column_mapping', {
      ...data.column_mapping,
      [field]: value,
    });
  };

  return (
    <AuthenticatedLayout>
      <Head title="Import Transactions" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Import Transactions</h1>
            <Link
              href={route('transactions.index')}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Back to Transactions
            </Link>
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 bg-gray-50">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Import Transactions from CSV</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Upload a CSV file with transaction data to import multiple transactions at once.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  {/* Operator Selection */}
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
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        required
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

                  {/* File Upload */}
                  <div className="sm:col-span-3">
                    <label htmlFor="file" className="block text-sm font-medium text-gray-700">
                      CSV File *
                    </label>
                    <div className="mt-1">
                      <input
                        type="file"
                        id="file"
                        name="file"
                        accept=".csv"
                        onChange={handleFileChange}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        required
                      />
                    </div>
                    {errors.file && <div className="text-red-500 text-xs mt-1">{errors.file}</div>}
                    <p className="mt-2 text-xs text-gray-500">
                      Upload a CSV file with transaction data. Maximum file size: 10MB.
                    </p>
                  </div>

                  {/* Has Header Row */}
                  <div className="sm:col-span-3">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="has_header"
                          name="has_header"
                          type="checkbox"
                          checked={data.has_header}
                          onChange={(e) => setData('has_header', e.target.checked)}
                          className="focus:ring-green-500 h-4 w-4 text-green-600 border-gray-300 rounded"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="has_header" className="font-medium text-gray-700">
                          File has header row
                        </label>
                        <p className="text-gray-500">Check this if your CSV file includes column headers in the first row.</p>
                      </div>
                    </div>
                  </div>

                  {/* Date Format */}
                  <div className="sm:col-span-3">
                    <label htmlFor="date_format" className="block text-sm font-medium text-gray-700">
                      Date Format
                    </label>
                    <div className="mt-1">
                      <select
                        id="date_format"
                        name="date_format"
                        value={data.date_format}
                        onChange={(e) => setData('date_format', e.target.value)}
                        className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                      >
                        <option value="Y-m-d">YYYY-MM-DD (e.g., 2023-06-15)</option>
                        <option value="d/m/Y">DD/MM/YYYY (e.g., 15/06/2023)</option>
                        <option value="m/d/Y">MM/DD/YYYY (e.g., 06/15/2023)</option>
                        <option value="d-m-Y">DD-MM-YYYY (e.g., 15-06-2023)</option>
                        <option value="m-d-Y">MM-DD-YYYY (e.g., 06-15-2023)</option>
                      </select>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Select the date format used in your CSV file.
                    </p>
                  </div>
                </div>

                {/* Column Mapping */}
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900">Column Mapping</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Map your CSV columns to the required transaction fields. Enter the exact column names from your CSV file.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    {/* Required Fields */}
                    <div className="sm:col-span-3">
                      <label htmlFor="transaction_reference" className="block text-sm font-medium text-gray-700">
                        Transaction Reference Column *
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="transaction_reference"
                          value={data.column_mapping.transaction_reference}
                          onChange={(e) => handleColumnMappingChange('transaction_reference', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          required
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="transaction_date" className="block text-sm font-medium text-gray-700">
                        Transaction Date Column *
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="transaction_date"
                          value={data.column_mapping.transaction_date}
                          onChange={(e) => handleColumnMappingChange('transaction_date', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          required
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="winning_amount" className="block text-sm font-medium text-gray-700">
                        Winning Amount Column *
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="winning_amount"
                          value={data.column_mapping.winning_amount}
                          onChange={(e) => handleColumnMappingChange('winning_amount', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          required
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="bet_amount" className="block text-sm font-medium text-gray-700">
                        Bet Amount Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="bet_amount"
                          value={data.column_mapping.bet_amount}
                          onChange={(e) => handleColumnMappingChange('bet_amount', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                    </div>

                    {/* Taxpayer Information */}
                    <div className="sm:col-span-3">
                      <label htmlFor="taxpayer_id" className="block text-sm font-medium text-gray-700">
                        Taxpayer ID Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="taxpayer_id"
                          value={data.column_mapping.taxpayer_id}
                          onChange={(e) => handleColumnMappingChange('taxpayer_id', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Either Taxpayer ID or First Name + Last Name are required to identify taxpayers.
                      </p>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="tax_rate" className="block text-sm font-medium text-gray-700">
                        Tax Rate Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="tax_rate"
                          value={data.column_mapping.tax_rate}
                          onChange={(e) => handleColumnMappingChange('tax_rate', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        If not provided, the default tax rate of 5% will be used.
                      </p>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                        First Name Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="first_name"
                          value={data.column_mapping.first_name}
                          onChange={(e) => handleColumnMappingChange('first_name', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                        Last Name Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="last_name"
                          value={data.column_mapping.last_name}
                          onChange={(e) => handleColumnMappingChange('last_name', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                    </div>

                    {/* Additional Fields */}
                    <div className="sm:col-span-3">
                      <label htmlFor="game_type" className="block text-sm font-medium text-gray-700">
                        Game Type Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="game_type"
                          value={data.column_mapping.game_type}
                          onChange={(e) => handleColumnMappingChange('game_type', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label htmlFor="game_id" className="block text-sm font-medium text-gray-700">
                        Game ID Column
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          id="game_id"
                          value={data.column_mapping.game_id}
                          onChange={(e) => handleColumnMappingChange('game_id', e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sample CSV Format */}
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900">Sample CSV Format</h3>
                  <div className="mt-2 bg-gray-50 p-4 rounded-md overflow-x-auto">
                    <pre className="text-xs text-gray-700">
                      transaction_reference,transaction_date,taxpayer_id,first_name,last_name,bet_amount,winning_amount,tax_rate,game_type,game_id<br />
                      TX123456,2023-06-15,TP001,John,Doe,1000,5000,5,Sports Betting,SB12345<br />
                      TX123457,2023-06-15,TP002,Jane,Smith,500,2500,5,Casino,CS67890<br />
                      TX123458,2023-06-16,,Michael,Johnson,2000,10000,5,Lottery,LT54321
                    </pre>
                  </div>
                </div>
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                  <div className="flex items-center">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-4">
                      <div
                        className="bg-green-600 h-2.5 rounded-full"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500">{uploadProgress}%</span>
                  </div>
                </div>
              )}

              <div className="px-4 py-3 bg-gray-50 text-right sm:px-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={processing || isUploading}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  {processing || isUploading ? 'Uploading...' : 'Upload and Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
