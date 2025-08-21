import React, { useState, useEffect } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import {
    Search,
    Filter,
    Eye,
    Download,
    Calendar,
    TrendingUp,
    TrendingDown,
    CreditCard,
    Users,
    Upload,
    X,
    AlertCircle,
    CheckCircle,
    FileText
} from 'lucide-react';

export default function TransactionsIndex({
    auth,
    transactions,
    filters,
    operator,
    stats,
    flash
}) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [periodFilter, setPeriodFilter] = useState(filters.period || '');
    const [taxIdFilter, setTaxIdFilter] = useState(filters.tax_id_status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadResults, setUploadResults] = useState(null);
    const [uploadError, setUploadError] = useState(null);
    const [selectedTransactions, setSelectedTransactions] = useState([]);
    const [selectAll, setSelectAll] = useState(false);

    // Check for flash messages on component mount
    useEffect(() => {
        console.log('Flash message received:', flash);
        
        if (flash?.type === 'success' || flash?.type === 'warning') {
            console.log('Setting upload results:', flash.data);
            setUploadResults(flash.data);
            setIsUploadModalOpen(true);
        } else if (flash?.type === 'error') {
            console.log('Setting upload error:', flash.data);
            setUploadError(flash.data);
            setIsUploadModalOpen(true);
        }
    }, [flash]);

    const { data, setData, post, processing, errors, reset } = useForm({
        file: null
    });

    const handleSearch = () => {
        router.get(route('operator.transactions.index'), {
            search: searchTerm,
            status: statusFilter,
            period: periodFilter,
            tax_id_status: taxIdFilter,
            date_from: dateFrom,
            date_to: dateTo,
        }, { preserveState: true });
    };

    const handleReset = () => {
        setSearchTerm('');
        setStatusFilter('');
        setPeriodFilter('');
        setTaxIdFilter('');
        setDateFrom('');
        setDateTo('');
        setSelectedTransactions([]);
        setSelectAll(false);
        router.get(route('operator.transactions.index'));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const formatNumber = (number) => {
        return new Intl.NumberFormat('en-NG').format(number || 0);
    };

    const getStatusBadgeColor = (status) => {
        switch (status) {
            case 'processed': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'billed': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    // Checkbox selection handlers
    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        if (checked) {
            const transactionIds = transactions.data.map(transaction => transaction.id);
            setSelectedTransactions(transactionIds);
        } else {
            setSelectedTransactions([]);
        }
    };

    const handleSelectTransaction = (transactionId, checked) => {
        if (checked) {
            setSelectedTransactions(prev => [...prev, transactionId]);
        } else {
            setSelectedTransactions(prev => prev.filter(id => id !== transactionId));
            setSelectAll(false);
        }
    };

    // Check if we should show selection UI (for both billed transactions and without tax ID)
    const showSelectionUI = statusFilter === 'billed' || taxIdFilter === 'without_tax_id';

    // Handle WHT Submission
    const handleWhtSubmission = async () => {
        const selectedTransactionData = transactions.data.filter(transaction => 
            selectedTransactions.includes(transaction.id)
        );
        
        // Validate that selected transactions have tax_id
        const transactionsWithoutTaxId = selectedTransactionData.filter(transaction => 
            !transaction.tax_id && !transaction.taxpayer?.tax_id
        );
        
        if (transactionsWithoutTaxId.length > 0) {
            alert(`${transactionsWithoutTaxId.length} selected transaction(s) do not have Tax ID. Please ensure all selected transactions have Tax ID before proceeding.`);
            return;
        }
        
        // Confirm submission
        const confirmMessage = `Are you sure you want to submit ${selectedTransactions.length} transaction(s) to the Withholding Tax API?\n\nThis action will process the transactions and cannot be undone.`;
        if (!confirm(confirmMessage)) {
            return;
        }
        
        try {
            const response = await axios.post(route('operator.transactions.submit-wht'), {
                transaction_ids: selectedTransactions
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                }
            });

            if (response.data.success) {
                let message = response.data.message;
                
                if (response.data.results && response.data.results.errors && response.data.results.errors.length > 0) {
                    message += `\n\nValidation Errors:\n${response.data.results.errors.join('\n')}`;
                }
                
                alert(message);
                
                // Clear selections after successful submission
                setSelectedTransactions([]);
                setSelectAll(false);
                
                // Optionally refresh the page to show updated data
                router.reload();
            } else {
                alert(`Error: ${response.data.error}`);
            }
        } catch (error) {
            console.error('WHT Submission Error:', error);
            
            let errorMessage = 'Failed to submit transactions to WHT API. Please try again.';
            
            if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            } else if (error.response?.data?.details) {
                errorMessage += '\n\nDetails: ' + JSON.stringify(error.response.data.details);
            }
            
            alert(errorMessage);
        }
    };

    // Handle PayerID Registration
    const handlePayerIdRegistration = async () => {
        const selectedTransactionData = transactions.data.filter(transaction => 
            selectedTransactions.includes(transaction.id)
        );
        
        // Validate that selected transactions have NIN
        const transactionsWithoutNIN = selectedTransactionData.filter(transaction => 
            !transaction.punter_nin && !transaction.taxpayer?.nin
        );
        
        if (transactionsWithoutNIN.length > 0) {
            alert(`${transactionsWithoutNIN.length} selected transaction(s) do not have NIN. Please ensure all selected transactions have NIN before proceeding.`);
            return;
        }
        
        try {
            // Show loading state
            const originalButtonText = 'Register PayerID using NIN';
            
            const response = await axios.post(route('operator.transactions.register-payerid'), {
                transaction_ids: selectedTransactions
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                }
            });

            if (response.data.success) {
                let message = response.data.message;
                
                if (response.data.skipped && response.data.skipped.length > 0) {
                    message += `\n\nSkipped (${response.data.skipped_count}):\n${response.data.skipped.join('\n')}`;
                }
                
                if (response.data.errors && response.data.errors.length > 0) {
                    message += `\n\nErrors (${response.data.error_count}):\n${response.data.errors.join('\n')}`;
                }
                
                alert(message);
                
                // Clear selections after successful submission
                setSelectedTransactions([]);
                setSelectAll(false);
                
                // Optionally refresh the page to show updated data
                // router.reload();
            } else {
                alert(`Error: ${response.data.error}`);
            }
        } catch (error) {
            console.error('PayerID Registration Error:', error);
            
            let errorMessage = 'Failed to initiate PayerID registration. Please try again.';
            
            if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            } else if (error.response?.data?.details) {
                errorMessage += '\n\nDetails: ' + JSON.stringify(error.response.data.details);
            }
            
            alert(errorMessage);
        }
    };

    // Update selectAll state when individual selections change
    React.useEffect(() => {
        const allTransactionIds = transactions.data.map(transaction => transaction.id);
        const allSelected = allTransactionIds.length > 0 && allTransactionIds.every(id => selectedTransactions.includes(id));
        setSelectAll(allSelected);
    }, [selectedTransactions, transactions.data]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        console.log('File selected:', file);
        setData('file', file);
        
        // Reset any previous errors or results when a new file is selected
        setUploadResults(null);
        setUploadError(null);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        console.log('Uploading file:', data.file);
        
        // Clear previous results/errors
        setUploadResults(null);
        setUploadError(null);

        if (!data.file) {
            setUploadError({
                message: 'Please select a file to upload'
            });
            return;
        }

        // Use axios to make the request directly
        const formData = new FormData();
        formData.append('file', data.file);
        formData.append('_token', document.querySelector('meta[name="csrf-token"]').getAttribute('content'));

        try {
            const response = await axios.post(route('operator.transactions.bulk-upload'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            console.log('Upload success response:', response.data);
            
            if (response.data.success) {
                setUploadResults(response.data);
            } else {
                setUploadError(response.data);
            }
            
            // Reset the form
            setData('file', null);
            
            // Make sure the file input is cleared
            const fileInput = document.getElementById('csv-file-input');
            if (fileInput) {
                fileInput.value = '';
            }
            
        } catch (error) {
            console.error('Upload error:', error);
            
            if (error.response && error.response.data) {
                console.log('Error response data:', error.response.data);
                setUploadError(error.response.data);
            } else {
                setUploadError({
                    message: 'An unexpected error occurred while uploading the file.'
                });
            }
        }
    };

    const closeUploadModal = () => {
        setIsUploadModalOpen(false);
        setUploadResults(null);
        setUploadError(null);
        reset();
    };

    const downloadSampleTemplate = () => {
        // Create CSV content with all required columns in the correct order
        const headers = [
            'rc_number',
            'tax_id',
            'transaction_reference',
            'punter_full_name',
            'punter_bvn',
            'punter_nin',
            'punter_email',
            'punter_telephone',
            'punter_gender',
            'punter_contact_address',
            'bet_amount',
            'winning_amount',
            'transaction_date'
        ].join(',');

        const sampleRow1 = [
            'LIC001',
            'TAX001',
            'WIN-001-2025',
            'John Doe',
            '12345678901',
            '98765432109',
            'john.doe@example.com',
            '08012345678',
            'male',
            '"12 Ikoyi Street Lagos"',
            '500.00',
            '5000.00',
            '2025-08-18'
        ].join(',');

        const sampleRow2 = [
            'LIC002',
            'TAX002',
            'WIN-002-2025',
            'Jane Smith',
            '23456789012',
            '87654321098',
            'jane.smith@example.com',
            '08087654321',
            'female',
            '"34 Victoria Island Abuja"',
            '1000.00',
            '10000.00',
            '2025-08-18'
        ].join(',');

        const csvContent = [headers, sampleRow1, sampleRow2].join('\n');

        // Create a blob and download link
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', 'transactions_template.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            My Transactions
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Manage winning transactions for {operator.CoyRemitterName}
                        </p>
                    </div>
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            className="flex items-center space-x-2"
                            onClick={downloadSampleTemplate}
                        >
                            <Download className="h-4 w-4" />
                            <span>Template</span>
                        </Button>
                        <Button
                            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4"
                            onClick={() => setIsUploadModalOpen(true)}
                        >
                            <Upload className="h-4 w-4" />
                            <span>Upload CSV</span>
                        </Button>
                    </div>
                </div>
            }
        >

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Winnings</CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.total_winnings)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    From {formatNumber(stats.transaction_count)} transactions
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Tax</CardTitle>
                                <CreditCard className="h-4 w-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.total_tax)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    5% withholding tax (WHT)
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                                <Users className="h-4 w-4 text-purple-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-purple-600">{formatNumber(stats.transaction_count)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Winning records
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <Head title="My Transactions" />

                    {/* Add a standalone Upload CSV button at the top of the page */}
                    <div className="py-4 px-4 bg-white shadow-sm rounded-lg mb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900">Transaction Management</h3>
                                <p className="text-sm text-gray-500">Upload and manage your transaction records</p>
                            </div>
                            <div className="flex space-x-2">
                                <Button
                                    variant="outline"
                                    className="flex items-center space-x-2"
                                    onClick={downloadSampleTemplate}
                                >
                                    <Download className="h-4 w-4" />
                                    <span>Download Template</span>
                                </Button>
                                <Button
                                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => setIsUploadModalOpen(true)}
                                >
                                    <Upload className="h-4 w-4" />
                                    <span>Upload CSV</span>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Upload Modal */}
                    {isUploadModalOpen && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                            <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full">
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold">Upload Transactions CSV</h3>
                                        <button
                                            onClick={closeUploadModal}
                                            className="text-gray-500 hover:text-gray-700"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>

                                    {!uploadResults ? (
                                        <div>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Upload a CSV file with transaction records. The file must include the following columns:
                                            </p>

                                            <div className="bg-gray-50 p-3 rounded-md mb-4">
                                                <h4 className="font-medium text-sm mb-2">Required Columns:</h4>
                                                <ul className="text-xs text-gray-600 space-y-1">
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">transaction_reference</code> - Unique reference for the transaction</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">transaction_date</code> - Date in YYYY-MM-DD format</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">winning_amount</code> - Amount won</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">bet_amount</code> - Amount bet</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_full_name</code> - Full name of the punter</li>
                                                </ul>

                                                <h4 className="font-medium text-sm mt-3 mb-2">Optional Columns:</h4>
                                                <ul className="text-xs text-gray-600 space-y-1">
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">tax_id</code> - Taxpayer ID (optional)</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_email</code> - Email address</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_telephone</code> - Phone number</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_bvn</code> - Bank Verification Number</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_nin</code> - National ID Number</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_gender</code> - Gender (male/female)</li>
                                                    <li><code className="bg-gray-100 px-1 py-0.5 rounded">punter_contact_address</code> - Contact address</li>
                                                </ul>
                                            </div>

                                            <div className="flex items-center justify-between mb-4">
                                                <button
                                                    type="button"
                                                    onClick={downloadSampleTemplate}
                                                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                                                >
                                                    <FileText className="h-4 w-4 mr-1" />
                                                    Download Sample Template
                                                </button>

                                                <div className="text-xs text-gray-500">
                                                    Max file size: 10MB
                                                </div>
                                            </div>

                                            {uploadError && (
                                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex items-start">
                                                    <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                                                    <div className="w-full">
                                                        <p className="font-medium">Upload failed</p>
                                                        
                                                        {uploadError.file && (
                                                            <p className="text-sm mt-1">{Array.isArray(uploadError.file) ? uploadError.file.join(', ') : uploadError.file}</p>
                                                        )}
                                                        
                                                        {uploadError.message && (
                                                            <p className="text-sm mt-1">{uploadError.message}</p>
                                                        )}
                                                        
                                                        {uploadError.missing_columns && (
                                                            <div className="mt-2">
                                                                <p className="text-sm font-medium">Missing required columns:</p>
                                                                <ul className="text-sm mt-1 list-disc list-inside">
                                                                    {uploadError.missing_columns.map((column, index) => (
                                                                        <li key={index}><code className="bg-red-100 px-1 py-0.5 rounded">{column}</code></li>
                                                                    ))}
                                                                </ul>
                                                                <p className="text-sm mt-2">
                                                                    Please download the template and ensure your CSV follows the correct format.
                                                                </p>
                                                            </div>
                                                        )}
                                                        
                                                        {uploadError.date_format_errors && (
                                                            <div className="mt-2">
                                                                <p className="text-sm font-medium">Date format errors:</p>
                                                                <ul className="text-sm mt-1 list-disc list-inside">
                                                                    {uploadError.date_format_errors.map((error, index) => (
                                                                        <li key={index}>
                                                                            Row {error.row}: <code className="bg-red-100 px-1 py-0.5 rounded">{error.value}</code> - {error.message}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                                <p className="text-sm mt-2">
                                                                    Dates must be in YYYY-MM-DD format (e.g., 2025-08-18)
                                                                </p>
                                                            </div>
                                                        )}
                                                        
                                                        {uploadError.failed_records && uploadError.failed_records.length > 0 && (
                                                            <div className="mt-2">
                                                                <p className="text-sm font-medium">Validation errors:</p>
                                                                <div className="max-h-40 overflow-y-auto mt-1 text-sm">
                                                                    {uploadError.failed_records.map((record, index) => (
                                                                        <div key={index} className="mb-2 pb-2 border-b border-red-100">
                                                                            <p><strong>Row {record.row}:</strong></p>
                                                                            <ul className="list-disc list-inside">
                                                                                {Object.keys(record.errors || {}).map(field => (
                                                                                    <li key={field}>
                                                                                        <strong>{field}:</strong> {Array.isArray(record.errors[field]) ? record.errors[field].join(', ') : record.errors[field]}
                                                                                    </li>
                                                                                ))}
                                                                            </ul>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                        
                                                        {!uploadError.file && !uploadError.message && !uploadError.missing_columns && 
                                                         !uploadError.date_format_errors && !uploadError.failed_records && (
                                                            <div>
                                                                <p className="text-sm mt-1">Please check your CSV file format:</p>
                                                                <ul className="text-sm mt-1 list-disc list-inside">
                                                                    {Object.keys(uploadError).map(key => (
                                                                        <li key={key}>
                                                                            <strong>{key}:</strong> {Array.isArray(uploadError[key]) 
                                                                                ? uploadError[key].join(', ') 
                                                                                : (typeof uploadError[key] === 'object' 
                                                                                    ? JSON.stringify(uploadError[key]) 
                                                                                    : uploadError[key])}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                                <p className="text-sm mt-2">
                                                                    Common issues:
                                                                </p>
                                                                <ul className="text-sm mt-1 list-disc list-inside">
                                                                    <li>Date format must be YYYY-MM-DD (e.g., 2025-08-18)</li>
                                                                    <li>Numeric fields must contain valid numbers</li>
                                                                    <li>Required fields cannot be empty</li>
                                                                    <li>Text with commas must be enclosed in quotes</li>
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <form onSubmit={handleUpload} className="mt-4">
                                                <div className="mb-4">
                                                    <label htmlFor="csv-file-input" className="block text-sm font-medium text-gray-700 mb-1">
                                                        Select CSV File
                                                    </label>
                                                    <input
                                                        id="csv-file-input"
                                                        type="file"
                                                        accept=".csv"
                                                        onChange={handleFileChange}
                                                        className="block w-full text-sm text-gray-500
                                                            file:mr-4 file:py-2 file:px-4
                                                            file:rounded-md file:border-0
                                                            file:text-sm file:font-semibold
                                                            file:bg-blue-50 file:text-blue-700
                                                            hover:file:bg-blue-100"
                                                    />
                                                </div>

                                                <div className="flex justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={closeUploadModal}
                                                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 mr-2"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={processing || !data.file}
                                                        className={`py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                                                            processing || !data.file ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'
                                                        }`}
                                                    >
                                                        {processing ? 'Uploading...' : 'Upload'}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className={`p-4 rounded-md mb-4 ${
                                                uploadResults.success_count > 0
                                                    ? 'bg-green-50 border border-green-200'
                                                    : 'bg-yellow-50 border border-yellow-200'
                                            }`}>
                                                <div className="flex">
                                                    <div className="flex-shrink-0">
                                                        {uploadResults.success_count > 0 ? (
                                                            <CheckCircle className="h-5 w-5 text-green-600" />
                                                        ) : (
                                                            <AlertCircle className="h-5 w-5 text-yellow-600" />
                                                        )}
                                                    </div>
                                                    <div className="ml-3">
                                                        <h3 className={`text-sm font-medium ${
                                                            uploadResults.success_count > 0
                                                                ? 'text-green-800'
                                                                : 'text-yellow-800'
                                                        }`}>
                                                            Upload Results
                                                        </h3>
                                                        <div className="mt-2 text-sm">
                                                            <p className="font-medium">{uploadResults.message}</p>
                                                            <ul className="mt-1 list-disc list-inside">
                                                                <li>Total records: {uploadResults.total_records}</li>
                                                                <li>Successfully imported: {uploadResults.success_count}</li>
                                                                <li>Failed records: {uploadResults.failed_count}</li>
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {uploadResults.failed_count > 0 && (
                                                <div className="mt-4">
                                                    <h4 className="font-medium text-sm mb-2">Failed Records:</h4>
                                                    <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md">
                                                        <table className="min-w-full divide-y divide-gray-200">
                                                            <thead className="bg-gray-50">
                                                            <tr>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Row</th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error</th>
                                                            </tr>
                                                            </thead>
                                                            <tbody className="bg-white divide-y divide-gray-200">
                                                            {uploadResults.failed_records.map((record, index) => (
                                                                <tr key={index}>
                                                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                                                        {record.row}
                                                                    </td>
                                                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                                                        {record.data.transaction_reference || 'N/A'}
                                                                    </td>
                                                                    <td className="px-3 py-2 text-sm text-red-600">
                                                                        <ul className="list-disc list-inside">
                                                                            {Object.entries(record.errors).map(([field, errors]) => (
                                                                                <li key={field}>
                                                                                    {field}: {errors.join(', ')}
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-6 flex justify-end space-x-2">
                                                <Button
                                                    onClick={closeUploadModal}
                                                    className="bg-blue-600 hover:bg-blue-700"
                                                >
                                                    Close
                                                </Button>
                                                {uploadResults.success_count > 0 && (
                                                    <Button
                                                        onClick={() => {
                                                            closeUploadModal();
                                                            router.reload();
                                                        }}
                                                        className="bg-green-600 hover:bg-green-700"
                                                    >
                                                        View Transactions
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Filter className="h-5 w-5" />
                                <span>Filters</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                                <div className="md:col-span-2">
                                    <Input
                                        placeholder="Search by name, reference, BVN, NIN..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full"
                                    />
                                </div>

                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Status</SelectItem>
                                        <SelectItem value="processed">Processed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="billed">Billed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={taxIdFilter} onValueChange={setTaxIdFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Tax ID Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Records</SelectItem>
                                        <SelectItem value="with_tax_id">With Tax ID</SelectItem>
                                        <SelectItem value="without_tax_id">Without Tax ID</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={periodFilter} onValueChange={setPeriodFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Period" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Time</SelectItem>
                                        <SelectItem value="today">Today</SelectItem>
                                        <SelectItem value="week">This Week</SelectItem>
                                        <SelectItem value="month">This Month</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="flex space-x-2">
                                    <Button onClick={handleSearch} className="bg-green-600 hover:bg-green-700">
                                        Search
                                    </Button>
                                    <Button onClick={handleReset} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                                    <Input
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                                    <Input
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) => setDateTo(e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Transactions Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Winning Transactions</CardTitle>
                            <CardDescription>
                                Showing {transactions.data.length} of {transactions.total} transactions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full table-auto">
                                    <thead>
                                        <tr className="bg-gray-50">
                                            {showSelectionUI && (
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectAll}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                                    />
                                                </th>
                                            )}
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Reference
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Punter Details
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Winning Amount
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tax Amount
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {transactions.data.length > 0 ? transactions.data.map((transaction) => (
                                            <tr key={transaction.id} className="hover:bg-gray-50">
                                                {showSelectionUI && (
                                                    <td className="px-4 py-4 whitespace-nowrap">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTransactions.includes(transaction.id)}
                                                            onChange={(e) => handleSelectTransaction(transaction.id, e.target.checked)}
                                                            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                                        />
                                                    </td>
                                                )}
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {transaction.transaction_reference}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        Bet: {formatCurrency(transaction.bet_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {transaction.punter_full_name || `${transaction.taxpayer?.first_name} ${transaction.taxpayer?.last_name}`}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        {transaction.punter_email || transaction.taxpayer?.email}
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        BVN: {transaction.punter_bvn || transaction.taxpayer?.bvn || 'N/A'} |
                                                        NIN: {transaction.punter_nin || transaction.taxpayer?.nin || 'N/A'}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-green-600">
                                                        {formatCurrency(transaction.winning_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-blue-600">
                                                        {formatCurrency(transaction.tax_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(transaction.transaction_date).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <Badge className={getStatusBadgeColor(transaction.status)}>
                                                        {transaction.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                                    <Link
                                                        href={route('operator.transactions.show', transaction.id)}
                                                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
                                                    >
                                                        <Eye className="h-3 w-3 mr-1" />
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={showSelectionUI ? "8" : "7"} className="px-4 py-8 text-center text-gray-500">
                                                    No transactions found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* WHT Schedule Upload CTA Button - Only for Billed transactions */}
                            {statusFilter === 'billed' && selectedTransactions.length > 0 && (
                                <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <FileText className="h-5 w-5 text-purple-400" />
                                            </div>
                                            <div className="ml-3">
                                                <h3 className="text-sm font-medium text-purple-800">
                                                    {selectedTransactions.length} billed transaction{selectedTransactions.length !== 1 ? 's' : ''} selected
                                                </h3>
                                                <p className="text-sm text-purple-700">
                                                    Upload WHT schedule for selected billed transactions
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Button
                                                onClick={() => {
                                                    setSelectedTransactions([]);
                                                    setSelectAll(false);
                                                }}
                                                variant="outline"
                                                size="sm"
                                                className="text-purple-700 border-purple-300 hover:bg-purple-100"
                                            >
                                                Clear Selection
                                            </Button>
                                            <Button
                                                onClick={handleWhtSubmission}
                                                className="bg-purple-600 hover:bg-purple-700 text-white"
                                                size="sm"
                                            >
                                                <Upload className="h-4 w-4 mr-2" />
                                                WHT schedule upload
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* PayerID Registration CTA Button - Only for Without Tax ID transactions */}
                            {taxIdFilter === 'without_tax_id' && selectedTransactions.length > 0 && (
                                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <Users className="h-5 w-5 text-blue-400" />
                                            </div>
                                            <div className="ml-3">
                                                <h3 className="text-sm font-medium text-blue-800">
                                                    {selectedTransactions.length} transaction{selectedTransactions.length !== 1 ? 's' : ''} without Tax ID selected
                                                </h3>
                                                <p className="text-sm text-blue-700">
                                                    Register PayerID using NIN for selected transactions
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-3">
                                            <Button
                                                onClick={() => {
                                                    setSelectedTransactions([]);
                                                    setSelectAll(false);
                                                }}
                                                variant="outline"
                                                size="sm"
                                                className="text-blue-700 border-blue-300 hover:bg-blue-100"
                                            >
                                                Clear Selection
                                            </Button>
                                            <Button
                                                onClick={handlePayerIdRegistration}
                                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                                size="sm"
                                            >
                                                <Users className="h-4 w-4 mr-2" />
                                                Register PayerID using NIN
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pagination */}
                            {transactions.links && (
                                <div className="mt-6 flex justify-between items-center">
                                    <p className="text-sm text-gray-700">
                                        Showing {transactions.from} to {transactions.to} of {transactions.total} results
                                    </p>
                                    <div className="flex space-x-1">
                                        {transactions.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 text-sm rounded-md ${
                                                    link.active
                                                        ? 'bg-green-600 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
