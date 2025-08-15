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
    AlertCircle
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

    // Handle CSV upload
    const handleUploadTransactions = () => {
        if (!uploadFile) {
            setError('Please select a CSV file to upload');
            return;
        }
        setIsUploading(true);
        setError(null);
        setUploadMessage('');

        const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
        const formData = new FormData();
        formData.append('csv_file', uploadFile);

        axios.post(route('operator.tax-bills.upload-transactions'), formData, {
            headers: {
                'X-CSRF-TOKEN': csrfToken,
                'Content-Type': 'multipart/form-data',
                'Accept': 'application/json'
            }
        })
        .then(response => {
            setUploadMessage(response.data?.message || 'Upload completed successfully');
            setIsUploading(false);
            // Auto refresh query for current date range
            handleQueryTransactions();
        })
        .catch(err => {
            console.error('Error uploading CSV:', err);
            const res = err.response?.data;
            let msg = res?.message || 'Failed to upload CSV. Please check the file and try again.';
            if (res?.errors && Array.isArray(res.errors) && res.errors.length) {
                msg += `\nDetails: \n- ${res.errors.slice(0,5).join('\n- ')}`;
                if (res.error_count && res.error_count > 5) {
                    msg += `\n...and ${res.error_count - 5} more errors.`;
                }
            }
            setError(msg);
            setIsUploading(false);
        });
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
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Upload Transactions (CSV)
                                        </label>
                                        <Input
                                            type="file"
                                            accept=".csv,text/csv"
                                            onChange={(e) => setUploadFile(e.target.files[0])}
                                        />
                                        <p className="text-xs text-gray-500">Expected date format: YYYY-MM-DD. Columns: rc_number, tax_id, transaction_reference, bet_amount, winning_amount, transaction_date. Optional punter details supported.</p>
                                    </div>
                                    <div className="flex md:justify-end space-x-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                // Trigger browser download of CSV template
                                                window.location.href = route('operator.tax-bills.download-template');
                                            }}
                                            className="w-full md:w-auto"
                                        >
                                            Download CSV Template
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={handleUploadTransactions}
                                            disabled={isUploading || !uploadFile}
                                            className="bg-green-600 hover:bg-green-700 w-full md:w-auto"
                                        >
                                            {isUploading ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Uploading...
                                                </>
                                            ) : (
                                                <>Upload CSV</>
                                            )}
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
