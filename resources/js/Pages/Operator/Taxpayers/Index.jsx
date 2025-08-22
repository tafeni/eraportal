import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Search,
    Filter,
    Users,
    UserCheck,
    UserX,
    Calendar,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Eye,
    Edit,
    Download,
    RefreshCw,
    ChevronDown,
    X
} from 'lucide-react';

export default function Index({ taxpayers, filters, stats, operator }) {
    const [showFilters, setShowFilters] = useState(false);
    const [selectedTaxpayers, setSelectedTaxpayers] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    
    // State for PayerID Registration feedback
    const [isProcessing, setIsProcessing] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [registrationResults, setRegistrationResults] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchForm, setSearchForm] = useState({
        search: filters.search || '',
        tax_id_filter: filters.tax_id_filter || '',
        name: filters.name || '',
        email: filters.email || '',
        phone: filters.phone || '',
        address: filters.address || '',
        tax_id: filters.tax_id || '',
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
        status: filters.status || '',
        sort: filters.sort || 'registration_date',
        direction: filters.direction || 'desc'
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/operator/taxpayers', searchForm, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        const clearedForm = {
            search: '',
            tax_id_filter: '',
            name: '',
            email: '',
            phone: '',
            address: '',
            tax_id: '',
            date_from: '',
            date_to: '',
            status: '',
            sort: 'registration_date',
            direction: 'desc'
        };
        setSearchForm(clearedForm);
        setSelectedTaxpayers([]);
        setSelectAll(false);
        router.get('/operator/taxpayers', clearedForm);
    };

    const handleSort = (field) => {
        const direction = filters.sort === field && filters.direction === 'asc' ? 'desc' : 'asc';
        router.get('/operator/taxpayers', { ...searchForm, sort: field, direction });
    };

    const exportData = () => {
        // Sanitize searchForm to ensure all values are strings and remove any function objects
        const sanitizedForm = {};
        Object.keys(searchForm).forEach(key => {
            const value = searchForm[key];
            // Only include string values, skip functions or objects
            if (typeof value === 'string' || typeof value === 'number') {
                sanitizedForm[key] = value;
            } else if (key === 'sort') {
                // Default sort value if corrupted
                sanitizedForm[key] = 'registration_date';
            } else if (key === 'direction') {
                // Default direction value if corrupted
                sanitizedForm[key] = 'desc';
            }
        });

        window.open(`/operator/taxpayers/export?${new URLSearchParams(sanitizedForm).toString()}`, '_blank');
    };

    // Checkbox selection handlers
    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        if (checked) {
            const taxpayerIds = taxpayers.data.map(taxpayer => taxpayer.id);
            setSelectedTaxpayers(taxpayerIds);
        } else {
            setSelectedTaxpayers([]);
        }
    };

    const handleSelectTaxpayer = (taxpayerId, checked) => {
        if (checked) {
            setSelectedTaxpayers(prev => [...prev, taxpayerId]);
        } else {
            setSelectedTaxpayers(prev => prev.filter(id => id !== taxpayerId));
            setSelectAll(false);
        }
    };

    // Check if we should show selection UI (only for without tax ID filter)
    const showSelectionUI = searchForm.tax_id_filter === 'without_tax_id';

    // Handle PayerID Registration with improved feedback
    const handlePayerIdRegistration = async () => {
        const selectedTaxpayerData = taxpayers.data.filter(taxpayer => 
            selectedTaxpayers.includes(taxpayer.id)
        );
        
        // Validate that selected taxpayers have NIN
        const taxpayersWithoutNIN = selectedTaxpayerData.filter(taxpayer => 
            !taxpayer.nin
        );
        
        if (taxpayersWithoutNIN.length > 0) {
            alert(`${taxpayersWithoutNIN.length} selected taxpayer(s) do not have NIN. Please ensure all selected taxpayers have NIN before proceeding.`);
            return;
        }
        
        // Set loading state
        setIsProcessing(true);
        
        try {
            const response = await axios.post(route('operator.transactions.register-payerid'), {
                taxpayer_ids: selectedTaxpayers
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                }
            });

            if (response.data.success) {
                // Store detailed results for modal display
                setRegistrationResults({
                    success: true,
                    message: response.data.message,
                    jobsDispatched: response.data.jobs_dispatched || 0,
                    totalTaxpayers: response.data.total_taxpayers || selectedTaxpayers.length,
                    skipped: response.data.skipped || [],
                    skippedCount: response.data.skipped_count || 0,
                    errors: response.data.errors || [],
                    errorCount: response.data.error_count || 0,
                    selectedTaxpayerData: selectedTaxpayerData
                });
                
                // Show results modal instead of alert
                setShowResultModal(true);
                
                // Clear selections after successful submission
                setSelectedTaxpayers([]);
                setSelectAll(false);
                
            } else {
                setRegistrationResults({
                    success: false,
                    error: response.data.error || 'Unknown error occurred',
                    selectedTaxpayerData: selectedTaxpayerData
                });
                setShowResultModal(true);
            }
        } catch (error) {
            console.error('PayerID Registration Error:', error);
            
            let errorMessage = 'Failed to initiate PayerID registration. Please try again.';
            
            if (error.response?.data?.error) {
                errorMessage = error.response.data.error;
            } else if (error.response?.data?.details) {
                errorMessage += '\n\nDetails: ' + JSON.stringify(error.response.data.details);
            }
            
            setRegistrationResults({
                success: false,
                error: errorMessage,
                selectedTaxpayerData: selectedTaxpayerData
            });
            setShowResultModal(true);
        } finally {
            setIsProcessing(false);
        }
    };

    // Update selectAll state when individual selections change
    useEffect(() => {
        const allTaxpayerIds = taxpayers.data.map(taxpayer => taxpayer.id);
        const allSelected = allTaxpayerIds.length > 0 && allTaxpayerIds.every(id => selectedTaxpayers.includes(id));
        setSelectAll(allSelected);
    }, [selectedTaxpayers, taxpayers.data]);

    return (
        <AuthenticatedLayout>
            <Head title="Taxpayers" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h1 className="text-2xl font-bold flex items-center">
                                        <Users className="mr-3 h-8 w-8" />
                                        Taxpayer Management
                                    </h1>
                                    <p className="mt-2 text-blue-100">
                                        Manage and view taxpayer records for {operator.CoyRemitterName}
                                    </p>
                                </div>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg flex items-center transition-colors"
                                    >
                                        <Filter className="h-4 w-4 mr-2" />
                                        Filters
                                    </button>
                                    <button
                                        onClick={exportData}
                                        className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg flex items-center transition-colors"
                                    >
                                        <Download className="h-4 w-4 mr-2" />
                                        Export
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                                        <Users className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Taxpayers</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.total_taxpayers}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-green-100 text-green-600">
                                        <UserCheck className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">With Tax ID</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.with_tax_id}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-orange-100 text-orange-600">
                                        <UserX className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Without Tax ID</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.without_tax_id}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6">
                            {/* Quick Search */}
                            <form onSubmit={handleSearch} className="mb-4">
                                <div className="flex gap-4">
                                    <div className="flex-1 relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                        <input
                                            type="text"
                                            placeholder="Search by name, email, phone, address, or tax ID..."
                                            value={searchForm.search}
                                            onChange={(e) => setSearchForm({ ...searchForm, search: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center transition-colors"
                                    >
                                        <Search className="h-4 w-4 mr-2" />
                                        Search
                                    </button>
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </button>
                                </div>
                            </form>

                            {/* Advanced Filters */}
                            {showFilters && (
                                <div className="border-t pt-4">
                                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Status</label>
                                            <select
                                                value={searchForm.tax_id_filter}
                                                onChange={(e) => setSearchForm({ ...searchForm, tax_id_filter: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option value="">All</option>
                                                <option value="with_tax_id">With Tax ID</option>
                                                <option value="without_tax_id">Without Tax ID</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                            <input
                                                type="text"
                                                placeholder="Search by name"
                                                value={searchForm.name}
                                                onChange={(e) => setSearchForm({ ...searchForm, name: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input
                                                type="email"
                                                placeholder="Search by email"
                                                value={searchForm.email}
                                                onChange={(e) => setSearchForm({ ...searchForm, email: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                            <input
                                                type="text"
                                                placeholder="Search by phone"
                                                value={searchForm.phone}
                                                onChange={(e) => setSearchForm({ ...searchForm, phone: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID</label>
                                            <input
                                                type="text"
                                                placeholder="Search by Tax ID"
                                                value={searchForm.tax_id}
                                                onChange={(e) => setSearchForm({ ...searchForm, tax_id: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                            <input
                                                type="text"
                                                placeholder="Search by address"
                                                value={searchForm.address}
                                                onChange={(e) => setSearchForm({ ...searchForm, address: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                                            <input
                                                type="date"
                                                value={searchForm.date_from}
                                                onChange={(e) => setSearchForm({ ...searchForm, date_from: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                                            <input
                                                type="date"
                                                value={searchForm.date_to}
                                                onChange={(e) => setSearchForm({ ...searchForm, date_to: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end mt-4 space-x-3">
                                        <button
                                            type="button"
                                            onClick={clearFilters}
                                            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                                        >
                                            <X className="h-4 w-4 mr-2" />
                                            Clear
                                        </button>
                                        <button
                                            onClick={handleSearch}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center transition-colors"
                                        >
                                            <Filter className="h-4 w-4 mr-2" />
                                            Apply Filters
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Taxpayers Table */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {showSelectionUI && (
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                <input
                                                    type="checkbox"
                                                    checked={selectAll}
                                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                />
                                            </th>
                                        )}
                                        <th
                                            onClick={() => handleSort('first_name')}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                        >
                                            <div className="flex items-center">
                                                Name
                                                <ChevronDown className="ml-1 h-4 w-4" />
                                            </div>
                                        </th>
                                        <th
                                            onClick={() => handleSort('tax_id')}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                        >
                                            <div className="flex items-center">
                                                Tax ID
                                                <ChevronDown className="ml-1 h-4 w-4" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Contact Info
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Transaction Stats
                                        </th>
                                        <th
                                            onClick={() => handleSort('registration_date')}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                                        >
                                            <div className="flex items-center">
                                                Registration Date
                                                <ChevronDown className="ml-1 h-4 w-4" />
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {taxpayers.data.map((taxpayer) => (
                                        <tr key={taxpayer.id} className="hover:bg-gray-50">
                                            {showSelectionUI && (
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedTaxpayers.includes(taxpayer.id)}
                                                        onChange={(e) => handleSelectTaxpayer(taxpayer.id, e.target.checked)}
                                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                    />
                                                </td>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                            <span className="text-sm font-medium text-blue-600">
                                                                {taxpayer.first_name?.charAt(0)}{taxpayer.last_name?.charAt(0)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {taxpayer.first_name} {taxpayer.last_name}
                                                        </div>
                                                        {taxpayer.middle_name && (
                                                            <div className="text-sm text-gray-500">
                                                                {taxpayer.middle_name}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {taxpayer.tax_id ? (
                                                    <div className="flex items-center">
                                                        <CreditCard className="h-4 w-4 text-green-500 mr-2" />
                                                        <span className="text-sm font-medium text-gray-900">{taxpayer.tax_id}</span>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                        No Tax ID
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="space-y-1">
                                                    {taxpayer.email && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Mail className="h-3 w-3 mr-2" />
                                                            {taxpayer.email}
                                                        </div>
                                                    )}
                                                    {taxpayer.phone && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Phone className="h-3 w-3 mr-2" />
                                                            {taxpayer.phone}
                                                        </div>
                                                    )}
                                                    {taxpayer.address && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <MapPin className="h-3 w-3 mr-2" />
                                                            {taxpayer.address.substring(0, 30)}...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    <div>Transactions: {taxpayer.transactions_count || 0}</div>
                                                    {taxpayer.transactions && taxpayer.transactions[0] && (
                                                        <>
                                                            <div className="text-xs text-gray-500">
                                                                Winnings: ₦{Number(taxpayer.transactions[0].total_winnings || 0).toLocaleString()}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                Tax: ₦{Number(taxpayer.transactions[0].total_tax || 0).toLocaleString()}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <Calendar className="h-4 w-4 mr-2" />
                                                    {new Date(taxpayer.registration_date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex items-center space-x-3">
                                                    <Link
                                                        href={`/operator/taxpayers/${taxpayer.id}/edit`}
                                                        className="text-green-600 hover:text-green-900 flex items-center"
                                                    >
                                                        <Edit className="h-4 w-4 mr-1" />
                                                        {/*Edit*/}
                                                    </Link>
                                                    <Link
                                                        href={`/operator/transactions/${taxpayer.id}`}
                                                        className="text-blue-600 hover:text-blue-900 flex items-center"
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        {/*View*/}
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* PayerID Registration CTA Button - Only for Without Tax ID taxpayers */}
                        {showSelectionUI && selectedTaxpayers.length > 0 && (
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <Users className="h-5 w-5 text-blue-400" />
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-blue-800">
                                                {selectedTaxpayers.length} taxpayer{selectedTaxpayers.length !== 1 ? 's' : ''} without Tax ID selected
                                            </h3>
                                            <p className="text-sm text-blue-700">
                                                Register PayerID using NIN for selected taxpayers
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => {
                                                setSelectedTaxpayers([]);
                                                setSelectAll(false);
                                            }}
                                            className="bg-white py-2 px-4 border border-blue-300 rounded-md shadow-sm text-sm font-medium text-blue-700 hover:bg-blue-50"
                                        >
                                            Clear Selection
                                        </button>
                                        <button
                                            onClick={handlePayerIdRegistration}
                                            disabled={isProcessing}
                                            className={`${
                                                isProcessing 
                                                    ? 'bg-blue-400 cursor-not-allowed' 
                                                    : 'bg-blue-600 hover:bg-blue-700'
                                            } text-white py-2 px-4 rounded-md shadow-sm text-sm font-medium flex items-center`}
                                        >
                                            {isProcessing ? (
                                                <>
                                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <Users className="h-4 w-4 mr-2" />
                                                    Register PayerID using NIN
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Pagination */}
                        {taxpayers.links && (
                            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {taxpayers.prev_page_url && (
                                            <Link
                                                href={taxpayers.prev_page_url}
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Previous
                                            </Link>
                                        )}
                                        {taxpayers.next_page_url && (
                                            <Link
                                                href={taxpayers.next_page_url}
                                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Next
                                            </Link>
                                        )}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-gray-700">
                                                Showing <span className="font-medium">{taxpayers.from}</span> to{' '}
                                                <span className="font-medium">{taxpayers.to}</span> of{' '}
                                                <span className="font-medium">{taxpayers.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                {taxpayers.links.map((link, index) => (
                                                    <Link
                                                        key={index}
                                                        href={link.url || '#'}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                            link.active
                                                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                        } ${
                                                            index === 0 ? 'rounded-l-md' : ''
                                                        } ${
                                                            index === taxpayers.links.length - 1 ? 'rounded-r-md' : ''
                                                        }`}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                    />
                                                ))}
                                            </nav>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* PayerID Registration Results Modal */}
                        {showResultModal && registrationResults && (
                            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                                <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                                    <div className="mt-3">
                                        {/* Modal Header */}
                                        <div className="flex items-center justify-between pb-4 border-b">
                                            <h3 className="text-lg font-medium text-gray-900">
                                                PayerID Registration Results
                                            </h3>
                                            <button
                                                onClick={() => setShowResultModal(false)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                <X className="h-6 w-6" />
                                            </button>
                                        </div>

                                        {/* Modal Content */}
                                        <div className="mt-4 max-h-96 overflow-y-auto">
                                            {registrationResults.success ? (
                                                <div>
                                                    {/* Success Summary */}
                                                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                                        <div className="flex items-center">
                                                            <UserCheck className="h-5 w-5 text-green-400 mr-2" />
                                                            <h4 className="text-sm font-medium text-green-800">
                                                                Registration Initiated Successfully
                                                            </h4>
                                                        </div>
                                                        <p className="mt-2 text-sm text-green-700">
                                                            {registrationResults.message}
                                                        </p>
                                                        <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                                                            <div>
                                                                <span className="font-medium text-green-800">Jobs Dispatched:</span>
                                                                <span className="ml-2 text-green-700">{registrationResults.jobsDispatched}</span>
                                                            </div>
                                                            <div>
                                                                <span className="font-medium text-green-800">Total Selected:</span>
                                                                <span className="ml-2 text-green-700">{registrationResults.totalTaxpayers}</span>
                                                            </div>
                                                        </div>
                                                        
                                                        {/* Processing Information */}
                                                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                                            <div className="flex items-start">
                                                                <RefreshCw className="h-4 w-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                                                                <div className="text-sm text-blue-700">
                                                                    <p className="font-medium">Background Processing</p>
                                                                    <p className="mt-1">
                                                                        PayerID registration jobs are now running in the background. 
                                                                        This process may take 2-5 minutes to complete depending on the number of taxpayers.
                                                                    </p>
                                                                    <p className="mt-2">
                                                                        <span className="font-medium">Next Steps:</span> You can continue working or refresh this page in a few minutes to see the updated Tax IDs.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Skipped Items */}
                                                    {registrationResults.skippedCount > 0 && (
                                                        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                            <h4 className="text-sm font-medium text-yellow-800 mb-2">
                                                                Skipped ({registrationResults.skippedCount})
                                                            </h4>
                                                            <ul className="text-sm text-yellow-700 space-y-1">
                                                                {registrationResults.skipped.map((item, index) => (
                                                                    <li key={index} className="flex items-start">
                                                                        <span className="mr-2">•</span>
                                                                        <span>{item}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {/* Error Items */}
                                                    {registrationResults.errorCount > 0 && (
                                                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                                            <h4 className="text-sm font-medium text-red-800 mb-2">
                                                                Errors ({registrationResults.errorCount})
                                                            </h4>
                                                            <ul className="text-sm text-red-700 space-y-1">
                                                                {registrationResults.errors.map((item, index) => (
                                                                    <li key={index} className="flex items-start">
                                                                        <span className="mr-2">•</span>
                                                                        <span>{item}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {/* Selected Taxpayers Details */}
                                                    <div className="mb-4">
                                                        <h4 className="text-sm font-medium text-gray-800 mb-2">
                                                            Selected Taxpayers ({registrationResults.selectedTaxpayerData.length})
                                                        </h4>
                                                        <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                                                            <ul className="text-sm text-gray-600 space-y-1">
                                                                {registrationResults.selectedTaxpayerData.map((taxpayer, index) => (
                                                                    <li key={index} className="flex items-center justify-between">
                                                                        <span>{taxpayer.first_name} {taxpayer.last_name}</span>
                                                                        <span className="text-xs text-gray-500">
                                                                            NIN: {taxpayer.nin || 'N/A'}
                                                                        </span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Error State */
                                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                                    <div className="flex items-center">
                                                        <UserX className="h-5 w-5 text-red-400 mr-2" />
                                                        <h4 className="text-sm font-medium text-red-800">
                                                            Registration Failed
                                                        </h4>
                                                    </div>
                                                    <p className="mt-2 text-sm text-red-700">
                                                        {registrationResults.error}
                                                    </p>
                                                    {registrationResults.selectedTaxpayerData && (
                                                        <div className="mt-4">
                                                            <h5 className="text-sm font-medium text-red-800 mb-2">
                                                                Selected Taxpayers ({registrationResults.selectedTaxpayerData.length})
                                                            </h5>
                                                            <div className="bg-red-25 rounded p-2 max-h-32 overflow-y-auto">
                                                                <ul className="text-sm text-red-600 space-y-1">
                                                                    {registrationResults.selectedTaxpayerData.map((taxpayer, index) => (
                                                                        <li key={index}>
                                                                            {taxpayer.first_name} {taxpayer.last_name}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Modal Footer */}
                                        <div className="mt-6 pt-4 border-t flex justify-end space-x-3">
                                            <button
                                                onClick={() => setShowResultModal(false)}
                                                className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-md text-sm font-medium"
                                            >
                                                Close
                                            </button>
                                            {registrationResults.success && registrationResults.jobsDispatched > 0 && (
                                                <button
                                                    onClick={() => {
                                                        setIsRefreshing(true);
                                                        // Close modal and reload page
                                                        setTimeout(() => {
                                                            setShowResultModal(false);
                                                            // Use window.location.reload() for a complete page refresh
                                                            window.location.reload();
                                                        }, 800);
                                                    }}
                                                    disabled={isRefreshing}
                                                    className={`${
                                                        isRefreshing 
                                                            ? 'bg-blue-400 cursor-not-allowed' 
                                                            : 'bg-blue-600 hover:bg-blue-700'
                                                    } text-white py-2 px-4 rounded-md text-sm font-medium flex items-center`}
                                                >
                                                    <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                                    {isRefreshing ? 'Refreshing...' : 'Refresh to Check Updates'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
