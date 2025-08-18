import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/Components/ui/select';
import WebGuidReceipt from '@/Components/WebGuidReceipt';
import axios from 'axios';
import { 
    Calendar, 
    ArrowRight,
    ArrowLeft,
    Loader2, 
    Search,
    Users, 
    FileText, 
    CreditCard,
    AlertCircle,
    Upload,
    X,
    CheckCircle
} from 'lucide-react';

export default function CreateTaxBill({ auth, operator, agencyCodes, revenueCodes }) {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [queryResults, setQueryResults] = useState(null);
    const [error, setError] = useState(null);
    const [selectedTaxpayers, setSelectedTaxpayers] = useState({});
    const [selectAll, setSelectAll] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');
    const [selectedAgencyCode, setSelectedAgencyCode] = useState('');
    const [selectedRevenueCode, setSelectedRevenueCode] = useState('');
    const [webGuidResponse, setWebGuidResponse] = useState(null);
    const [showWebGuidReceipt, setShowWebGuidReceipt] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadResults, setUploadResults] = useState(null);
    const [uploadError, setUploadError] = useState(null);
    
    // Set default date range (last 30 days)
    React.useEffect(() => {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        setEndDate(formatDateForInput(today));
        setStartDate(formatDateForInput(thirtyDaysAgo));
    }, []);

    // Format date for input field (YYYY-MM-DD)
    const formatDateForInput = (date) => {
        return date.toISOString().split('T')[0];
    };

    // Format currency as Nigerian Naira
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const handleQueryTransactions = () => {
        setIsLoading(true);
        setError(null);
        setSelectedTaxpayers({});
        setSelectAll(false);
        
        // Get CSRF token from meta tag
        const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        
        // Make API call to query transactions
        axios.post(route('operator.tax-bills.query-transactions'), {
            date_from: startDate,
            date_to: endDate
        }, {
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        })
        .then(response => {
            console.log('API Response:', response.data);
            setQueryResults(response.data);
            setIsLoading(false);
        })
        .catch(err => {
            console.error('Error querying transactions:', err);
            setError(err.response?.data?.message || 'Failed to query transactions. Please try again.');
            setIsLoading(false);
        });
    };

    // Handle file selection
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        console.log('File selected:', file);
        setUploadFile(file);
        
        // Reset any previous errors or results when a new file is selected
        setUploadResults(null);
        setUploadError(null);
        setUploadMessage('');
    };

    // Handle CSV upload with robust error handling
    const handleUploadTransactions = async () => {
        console.log('Uploading file:', uploadFile);
        
        // Clear previous results/errors
        setUploadResults(null);
        setUploadError(null);
        setUploadMessage('');

        if (!uploadFile) {
            setUploadError({
                message: 'Please select a file to upload'
            });
            return;
        }

        setIsUploading(true);

        // Use axios to make the request directly
        const formData = new FormData();
        formData.append('csv_file', uploadFile);
        formData.append('_token', document.querySelector('meta[name="csrf-token"]').getAttribute('content'));

        try {
            const response = await axios.post(route('operator.tax-bills.upload-transactions'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            console.log('Upload success response:', response.data);
            
            if (response.data.success) {
                setUploadResults(response.data);
                setUploadMessage('Upload completed successfully');
                // Auto refresh query for current date range
                handleQueryTransactions();
            } else {
                setUploadError(response.data);
            }
            
            // Reset the file input
            setUploadFile(null);
            const fileInput = document.getElementById('csv-file-input');
            if (fileInput) {
                fileInput.value = '';
            }
            
            setIsUploading(false);
            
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
            
            setIsUploading(false);
        }
    };

    // Open upload modal
    const openUploadModal = () => {
        setIsUploadModalOpen(true);
        setUploadResults(null);
        setUploadError(null);
        setUploadMessage('');
    };

    // Close upload modal
    const closeUploadModal = () => {
        setIsUploadModalOpen(false);
        setUploadResults(null);
        setUploadError(null);
        setUploadFile(null);
        setUploadMessage('');
    };

    // Handle checkbox change for individual taxpayer
    const handleTaxpayerSelect = (taxpayerId) => {
        setSelectedTaxpayers(prev => ({
            ...prev,
            [taxpayerId]: !prev[taxpayerId]
        }));
    };

    // Handle select all checkbox
    const handleSelectAll = () => {
        const newSelectAll = !selectAll;
        setSelectAll(newSelectAll);
        
        if (newSelectAll) {
            // Select all taxpayers
            const allSelected = {};
            queryResults.taxpayer_summaries.forEach(taxpayer => {
                allSelected[taxpayer.taxpayer_id] = true;
            });
            setSelectedTaxpayers(allSelected);
        } else {
            // Deselect all
            setSelectedTaxpayers({});
        }
    };

    // Count selected taxpayers
    const selectedCount = Object.values(selectedTaxpayers).filter(Boolean).length;

    // Calculate total tax amount for selected taxpayers
    const calculateSelectedTaxAmount = () => {
        if (!queryResults) return 0;
        
        return queryResults.taxpayer_summaries
            .filter(taxpayer => selectedTaxpayers[taxpayer.taxpayer_id])
            .reduce((sum, taxpayer) => sum + parseFloat(taxpayer.total_tax), 0);
    };

    // Handle create tax bill
    const handleCreateTaxBill = () => {
        setIsCreating(true);
        setError(null);
        
        const selectedTaxpayerIds = Object.keys(selectedTaxpayers).filter(id => selectedTaxpayers[id]);
        
        if (selectedTaxpayerIds.length === 0) {
            setError('Please select at least one taxpayer');
            setIsCreating(false);
            return;
        }
        
        // Get CSRF token from meta tag
        const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        
        axios.post(route('operator.tax-bills.store'), {
            taxpayer_ids: selectedTaxpayerIds,
            date_from: startDate,
            date_to: endDate,
            agency_code_id: selectedAgencyCode || null,
            revenue_code_id: selectedRevenueCode || null
        }, {
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        })
        .then(response => {
            setIsCreating(false);
            
            // Check if we have WebGuid response data
            if (response.data.tax_bill && response.data.tax_bill.web_guid_response) {
                setWebGuidResponse(response.data.tax_bill.web_guid_response);
                setShowWebGuidReceipt(true);
            } else {
                // If no WebGuid data, just show a success message
                alert('Tax bill created successfully!');
                
                // Reset the form
                setQueryResults(null);
                setSelectedTaxpayers({});
                setSelectAll(false);
            }
        })
        .catch(error => {
            setIsCreating(false);
            
            if (error.response && error.response.data && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                setError('An error occurred while creating the tax bill');
            }
            
            console.error('Error creating tax bill:', error);
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Create Tax Bill</h2>}
        >
            <Head title="Create Tax Bill" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Header with back button */}
                    <div className="flex items-center space-x-4">
                        <Link 
                            href={route('operator.tax-bills.index')} 
                            className="text-gray-600 hover:text-gray-800"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                Create Tax Bill
                            </h2>
                            <p className="text-sm text-gray-500">
                                Create a new tax bill for unbilled transactions
                            </p>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {/* Main Content */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Search className="h-5 w-5" />
                                <span>Query Transactions</span>
                            </CardTitle>
                            <CardDescription>
                                Upload a CSV and/or select a date range to query unbilled transactions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {/* Upload CSV */}
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900">Upload Transactions</h3>
                                        <p className="text-sm text-gray-500">Upload a CSV file to import transactions for tax bill creation</p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                // Trigger browser download of CSV template
                                                window.location.href = route('operator.tax-bills.download-template');
                                            }}
                                        >
                                            Download Template
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={openUploadModal}
                                            className="bg-green-600 hover:bg-green-700"
                                        >
                                            <Upload className="h-4 w-4 mr-2" />
                                            Upload CSV
                                        </Button>
                                    </div>
                                </div>
                                {uploadMessage && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                                        {uploadMessage}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Start Date
                                        </label>
                                        <Input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            End Date
                                        </label>
                                        <Input
                                            type="date"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Agency Code
                                        </label>
                                        <Select 
                                            value={selectedAgencyCode} 
                                            onValueChange={(value) => {
                                                console.log("Selected agency code:", value);
                                                setSelectedAgencyCode(value);
                                            }}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select agency code" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">Select agency code</SelectItem>
                                                {agencyCodes && agencyCodes.map(agency => (
                                                    <SelectItem key={agency.id} value={String(agency.id)}>
                                                        {agency.code} - {agency.description}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Revenue Code
                                        </label>
                                        <Select 
                                            value={selectedRevenueCode} 
                                            onValueChange={(value) => {
                                                console.log("Selected revenue code:", value);
                                                setSelectedRevenueCode(value);
                                            }}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select revenue code" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">Select revenue code</SelectItem>
                                                {revenueCodes && revenueCodes.map(revenue => (
                                                    <SelectItem key={revenue.id} value={String(revenue.id)}>
                                                        {revenue.code} - {revenue.description}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                
                                <div className="flex justify-end">
                                    <Button
                                        onClick={handleQueryTransactions}
                                        disabled={isLoading || !startDate || !endDate}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Querying...
                                            </>
                                        ) : (
                                            <>
                                                Query Transactions
                                                <ArrowRight className="h-4 w-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Taxpayers</CardTitle>
                                <Users className="h-4 w-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-600">
                                    {queryResults ? queryResults.taxpayer_summaries.length : 0}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    With unbilled transactions
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                                <FileText className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">
                                    {queryResults ? queryResults.total_count : 0}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    For selected period
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    {selectedCount > 0 ? `Selected Tax (${selectedCount})` : 'Total Tax'}
                                </CardTitle>
                                <CreditCard className="h-4 w-4 text-purple-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-purple-600">
                                    {selectedCount > 0 
                                        ? formatCurrency(calculateSelectedTaxAmount())
                                        : queryResults 
                                            ? formatCurrency(queryResults.total_tax_amount) 
                                            : '₦0.00'
                                    }
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    {selectedCount > 0 ? 'Selected unbilled tax' : 'Unbilled tax amount'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Taxpayer Results Table */}
                    {queryResults && queryResults.taxpayer_summaries.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Taxpayers with Unbilled Transactions</CardTitle>
                                <CardDescription>
                                    Select taxpayers to include in the tax bill
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    <div className="flex items-center">
                                                        <input 
                                                            type="checkbox" 
                                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                                            checked={selectAll}
                                                            onChange={handleSelectAll}
                                                        />
                                                        <span className="ml-2">All</span>
                                                    </div>
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Name
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tax ID
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Transactions
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Total Winning
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Total Tax
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {queryResults.taxpayer_summaries.map((taxpayer) => (
                                                <tr key={taxpayer.taxpayer_id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <input 
                                                            type="checkbox" 
                                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                                            checked={!!selectedTaxpayers[taxpayer.taxpayer_id]}
                                                            onChange={() => handleTaxpayerSelect(taxpayer.taxpayer_id)}
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">{taxpayer.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-500">{taxpayer.tax_id}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {taxpayer.transaction_count}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {formatCurrency(taxpayer.total_winning)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {formatCurrency(taxpayer.total_tax)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="mt-6 flex justify-between items-center">
                                    <div className="text-sm text-gray-500">
                                        {selectedCount > 0 
                                            ? `${selectedCount} taxpayer${selectedCount !== 1 ? 's' : ''} selected` 
                                            : 'No taxpayers selected'}
                                    </div>
                                    <Button 
                                        className="bg-blue-600 hover:bg-blue-700"
                                        onClick={handleCreateTaxBill}
                                        disabled={selectedCount === 0 || isCreating}
                                    >
                                        {isCreating ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                Create Tax Bill
                                                <ArrowRight className="h-4 w-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* No Results Message */}
                    {queryResults && queryResults.taxpayer_summaries.length === 0 && (
                        <Card>
                            <CardContent className="py-8">
                                <div className="text-center">
                                    <FileText className="h-12 w-12 mx-auto text-gray-400" />
                                    <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions found</h3>
                                    <p className="mt-1 text-sm text-gray-500">
                                        No unbilled transactions were found for the selected date range.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    
                    {/* WebGuid Receipt */}
                    {showWebGuidReceipt && webGuidResponse && (
                        <Card>
                            <CardHeader>
                                <CardTitle>WebGuid Receipt</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <WebGuidReceipt data={webGuidResponse} />
                            </CardContent>
                        </Card>
                    )}

                    {/* CSV Upload Modal */}
                    {isUploadModalOpen && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                                <div className="mt-3">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-medium text-gray-900">Upload CSV File</h3>
                                        <button
                                            onClick={closeUploadModal}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            <X className="h-6 w-6" />
                                        </button>
                                    </div>

                                    {/* Upload Results */}
                                    {uploadResults && (
                                        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
                                            <div className="flex">
                                                <CheckCircle className="h-5 w-5 text-green-400" />
                                                <div className="ml-3">
                                                    <h3 className="text-sm font-medium text-green-800">
                                                        Upload Successful
                                                    </h3>
                                                    <div className="mt-2 text-sm text-green-700">
                                                        <p>{uploadResults.message}</p>
                                                        <ul className="list-disc list-inside mt-2">
                                                            <li>Total records: {uploadResults.total_records}</li>
                                                            <li>Successful: {uploadResults.success_count}</li>
                                                            <li>Failed: {uploadResults.failed_count}</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Upload Errors */}
                                    {uploadError && (
                                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                                            <div className="flex">
                                                <AlertCircle className="h-5 w-5 text-red-400" />
                                                <div className="ml-3">
                                                    <h3 className="text-sm font-medium text-red-800">
                                                        Upload Failed
                                                    </h3>
                                                    <div className="mt-2 text-sm text-red-700">
                                                        <p>{uploadError.message}</p>

                                                        {/* Missing Columns */}
                                                        {uploadError.missing_columns && uploadError.missing_columns.length > 0 && (
                                                            <div className="mt-3">
                                                                <p className="font-medium">Missing required columns:</p>
                                                                <ul className="list-disc list-inside mt-1">
                                                                    {uploadError.missing_columns.map((column, index) => (
                                                                        <li key={index}>{column}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}

                                                        {/* Date Format Errors */}
                                                        {uploadError.date_format_errors && uploadError.date_format_errors.length > 0 && (
                                                            <div className="mt-3">
                                                                <p className="font-medium">Date format errors:</p>
                                                                <ul className="list-disc list-inside mt-1">
                                                                    {uploadError.date_format_errors.slice(0, 5).map((error, index) => (
                                                                        <li key={index}>
                                                                            Row {error.row}: "{error.value}" - {error.message}
                                                                        </li>
                                                                    ))}
                                                                    {uploadError.date_format_errors.length > 5 && (
                                                                        <li>... and {uploadError.date_format_errors.length - 5} more date format errors</li>
                                                                    )}
                                                                </ul>
                                                            </div>
                                                        )}

                                                        {/* Validation Errors */}
                                                        {uploadError.failed_records && uploadError.failed_records.length > 0 && (
                                                            <div className="mt-3">
                                                                <p className="font-medium">Validation errors:</p>
                                                                <ul className="list-disc list-inside mt-1">
                                                                    {uploadError.failed_records.slice(0, 5).map((record, index) => (
                                                                        <li key={index}>
                                                                            Row {record.row}: {Object.keys(record.errors).map(field => 
                                                                                `${field}: ${record.errors[field].join(', ')}`
                                                                            ).join('; ')}
                                                                        </li>
                                                                    ))}
                                                                    {uploadError.failed_records.length > 5 && (
                                                                        <li>... and {uploadError.failed_records.length - 5} more validation errors</li>
                                                                    )}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* File Upload Form */}
                                    <form onSubmit={(e) => { e.preventDefault(); handleUploadTransactions(); }} className="mt-4">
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
                                            <p className="text-xs text-gray-500 mt-1">
                                                Required columns: tax_id, transaction_reference, bet_amount, winning_amount, transaction_date (YYYY-MM-DD format)
                                            </p>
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
                                                disabled={isUploading || !uploadFile}
                                                className={`py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                                                    isUploading || !uploadFile ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'
                                                }`}
                                            >
                                                {isUploading ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin inline" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    'Upload'
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
