import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    FileText, 
    BarChart3, 
    PieChart, 
    Calendar, 
    Download, 
    Filter, 
    Search,
    RefreshCw,
    Building,
    Target,
    Activity,
    AlertCircle,
    CheckCircle,
    Clock,
    MapPin,
    Zap,
    Receipt,
    CreditCard,
    Coins,
    X,
    Users
} from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function Index({ analytics, operators, taxpayers, filters, dateRange }) {
    const [selectedDateRange, setSelectedDateRange] = useState({
        start_date: dateRange?.start?.split('T')[0] || '',
        end_date: dateRange?.end?.split('T')[0] || ''
    });
    
    const [activeFilters, setActiveFilters] = useState(filters || {});
    const [showFilters, setShowFilters] = useState(false);
    const [selectedTab, setSelectedTab] = useState('overview');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedQuickPeriod, setSelectedQuickPeriod] = useState('');

    // Debug logging to check data
    console.log('Analytics Page Data:', { analytics, operators, taxpayers, filters, dateRange });
    console.log('Operators specifically:', operators);
    console.log('Operators type:', typeof operators);
    console.log('Operators length:', operators ? operators.length : 'undefined');
    console.log('Operators array check:', Array.isArray(operators));

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 2
        }).format(amount || 0);
    };

    const formatNumber = (number) => {
        return new Intl.NumberFormat('en-NG').format(number || 0);
    };

    const formatPercentage = (percentage) => {
        return `${(percentage || 0).toFixed(2)}%`;
    };

    const handleFilterChange = (key, value) => {
        setActiveFilters(prev => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        setIsLoading(true);
        console.log('Applying filters:', { activeFilters, selectedDateRange });
        
        try {
            router.get('/analytics', {
                ...activeFilters,
                ...selectedDateRange
            }, {
                preserveState: false,
                onFinish: () => {
                    setIsLoading(false);
                    console.log('Filters applied successfully');
                },
                onError: (errors) => {
                    setIsLoading(false);
                    console.error('Filter application failed:', errors);
                }
            });
        } catch (error) {
            setIsLoading(false);
            console.error('Error applying filters:', error);
        }
    };

    const exportData = (type, format) => {
        const params = new URLSearchParams({
            ...activeFilters,
            ...selectedDateRange,
            type: type,
            format: format
        });
        
        window.open(`${route('analytics.export')}?${params.toString()}`, '_blank');
    };

    const handleQuickPeriod = (period) => {
        if (!period) {
            setSelectedQuickPeriod('');
            return;
        }

        const today = new Date();
        let startDate, endDate;

        switch (period) {
            case 'today':
                startDate = new Date(today);
                endDate = new Date(today);
                break;
            case 'yesterday':
                startDate = new Date(today);
                startDate.setDate(today.getDate() - 1);
                endDate = new Date(startDate);
                break;
            case 'this_week':
                startDate = new Date(today);
                startDate.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
                endDate = new Date(today);
                break;
            case 'this_month':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                endDate = new Date(today);
                break;
            case 'last_month':
                startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                endDate = new Date(today.getFullYear(), today.getMonth(), 0); // Last day of previous month
                break;
            case 'this_year':
                startDate = new Date(today.getFullYear(), 0, 1);
                endDate = new Date(today);
                break;
            default:
                return;
        }

        // Format dates as YYYY-MM-DD for input fields
        const formatDate = (date) => {
            return date.toISOString().split('T')[0];
        };

        setSelectedDateRange({
            start_date: formatDate(startDate),
            end_date: formatDate(endDate)
        });

        setSelectedQuickPeriod(period);

        console.log(`Quick period selected: ${period}`, {
            start_date: formatDate(startDate),
            end_date: formatDate(endDate)
        });
    };

    const getGrowthIcon = (growth) => {
        if (growth > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
        if (growth < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
        return <Activity className="w-4 h-4 text-gray-600" />;
    };

    const tabs = [
        { id: 'overview', name: 'Overview', icon: BarChart3 },
        { id: 'withholding_tax', name: 'Withholding Tax', icon: DollarSign },
        { id: 'operators', name: 'Operator Performance', icon: Building },
        { id: 'transactions', name: 'Transaction Trends', icon: Activity },
        { id: 'compliance', name: 'Compliance', icon: CheckCircle },
        { id: 'geographical', name: 'Geographical', icon: MapPin }
    ];

    return (
        <MainLayout>
            <Head title="Data Analytics Dashboard" />
            
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Data Analytics Dashboard</h1>
                                <p className="mt-2 text-gray-600">Comprehensive analysis of Withholding Tax collection and operator performance</p>
                            </div>
                        </div>
                    </div>

                    {/* Comprehensive Query Tool - Above Cards */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center">
                                <Filter className="w-6 h-6 text-blue-600 mr-3" />
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Professional Query Tool</h2>
                                    <p className="text-sm text-gray-600">Filter and analyze data with comprehensive search parameters</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${
                                        showFilters 
                                            ? 'bg-red-600 hover:bg-red-700 text-white' 
                                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                                    }`}
                                >
                                    {showFilters ? (
                                        <><X className="w-4 h-4 mr-2" />Hide Filters</>
                                    ) : (
                                        <><Search className="w-4 h-4 mr-2" />Show Filters</>
                                    )}
                                </button>
                                <button
                                    onClick={applyFilters}
                                    disabled={isLoading}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                                    {isLoading ? 'Processing...' : 'Apply Query'}
                                </button>
                            </div>
                        </div>

                        {/* Enhanced Filter Status Indicator */}
                        {(activeFilters.operator_id || activeFilters.operator_rc_number || activeFilters.bill_status || activeFilters.min_amount || selectedDateRange.start_date || selectedDateRange.end_date) && (
                            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <CheckCircle className="w-5 h-5 text-blue-600 mr-2" />
                                        <span className="text-blue-800 font-medium">Active Filters Applied</span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setActiveFilters({});
                                            setSelectedDateRange({ start_date: '', end_date: '' });
                                            applyFilters();
                                        }}
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                                    >
                                        <X className="w-4 h-4 mr-1" />
                                        Clear All
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Enhanced Filters Panel */}
                    {showFilters && (
                        <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
                            <div className="mb-4">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Advanced Query Parameters</h3>
                                <p className="text-sm text-gray-600">Use multiple filters to create comprehensive data queries</p>
                            </div>
                            
                            {/* Date Range Section */}
                            <div className="mb-6">
                                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
                                    <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                                    Date Period Filter
                                </h4>
                                
                                {/* Quick Period Selection Dropdown */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Quick Period Selection</label>
                                    <select
                                        value={selectedQuickPeriod}
                                        onChange={(e) => handleQuickPeriod(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">Select a quick period...</option>
                                        <option value="today">Today</option>
                                        <option value="yesterday">Yesterday</option>
                                        <option value="this_week">This Week</option>
                                        <option value="this_month">This Month</option>
                                        <option value="last_month">Last Month</option>
                                        <option value="this_year">This Year</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                                        <input
                                            type="date"
                                            value={selectedDateRange.start_date}
                                            onChange={(e) => setSelectedDateRange(prev => ({ ...prev, start_date: e.target.value }))}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                                        <input
                                            type="date"
                                            value={selectedDateRange.end_date}
                                            onChange={(e) => setSelectedDateRange(prev => ({ ...prev, end_date: e.target.value }))}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Operator Filters Section */}
                            <div className="mb-6">
                                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
                                    <Building className="w-4 h-4 mr-2 text-green-600" />
                                    Operator Filters
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Operator Name</label>
                                        <select
                                            value={activeFilters.operator_id || ''}
                                            onChange={(e) => handleFilterChange('operator_id', e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="">All Operators</option>
                                            {operators && operators.length > 0 ? (
                                                operators.map(operator => (
                                                    <option key={operator.id} value={operator.id}>{operator.name}</option>
                                                ))
                                            ) : (
                                                <option disabled>No operators available</option>
                                            )}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">RC Number / License</label>
                                        <input
                                            type="text"
                                            placeholder="Search by RC Number or License"
                                            value={activeFilters.operator_rc_number || ''}
                                            onChange={(e) => handleFilterChange('operator_rc_number', e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Amount and Status Filters Section */}
                            <div className="mb-6">
                                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
                                    <Target className="w-4 h-4 mr-2 text-purple-600" />
                                    Amount & Status Filters
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Min Amount (₦)</label>
                                        <input
                                            type="number"
                                            placeholder="Minimum amount"
                                            value={activeFilters.min_amount || ''}
                                            onChange={(e) => handleFilterChange('min_amount', e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Max Amount (₦)</label>
                                        <input
                                            type="number"
                                            placeholder="Maximum amount"
                                            value={activeFilters.max_amount || ''}
                                            onChange={(e) => handleFilterChange('max_amount', e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Bill Status</label>
                                        <select
                                            value={activeFilters.bill_status || ''}
                                            onChange={(e) => handleFilterChange('bill_status', e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="">All Bills</option>
                                            <option value="paid">Paid Bills</option>
                                            <option value="unpaid">Unpaid Bills</option>
                                            <option value="overdue">Overdue Bills</option>
                                            <option value="pending">Pending Bills</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                                <div className="flex items-center text-sm text-gray-600">
                                    <Activity className="w-4 h-4 mr-2" />
                                    Query will be applied to all dashboard cards and charts
                                </div>
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => {
                                            setActiveFilters({});
                                            setSelectedDateRange({ start_date: '', end_date: '' });
                                        }}
                                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        Reset
                                    </button>
                                    <button
                                        onClick={applyFilters}
                                        disabled={isLoading}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center disabled:opacity-50"
                                    >
                                        <Search className="w-4 h-4 mr-2" />
                                        {isLoading ? 'Processing...' : 'Execute Query'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Financial Overview Cards - 8 Total Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                        {/* Existing Cards */}
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-100 text-sm font-medium">Total Transactions</p>
                                    <p className="text-2xl font-bold">{formatNumber(analytics.overview.total_transactions)}</p>
                                    <div className="flex items-center mt-2">
                                        {getGrowthIcon(analytics.overview.growth_metrics?.winnings_growth)}
                                        <span className="text-blue-100 text-sm ml-1">
                                            {formatPercentage(analytics.overview.growth_metrics?.winnings_growth)} vs previous
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 bg-blue-400 bg-opacity-30 rounded-lg">
                                    <Activity className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-green-100 text-sm font-medium">Total Winnings</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.total_winnings)}</p>
                                    <div className="flex items-center mt-2">
                                        {getGrowthIcon(analytics.overview.growth_metrics?.winnings_growth)}
                                        <span className="text-green-100 text-sm ml-1">
                                            {formatPercentage(analytics.overview.growth_metrics?.winnings_growth)} growth
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 bg-green-400 bg-opacity-30 rounded-lg">
                                    <NairaIcon className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-purple-100 text-sm font-medium">Withholding Tax Collected</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.total_withholding_tax)}</p>
                                    <div className="flex items-center mt-2">
                                        {getGrowthIcon(analytics.overview.growth_metrics?.tax_growth)}
                                        <span className="text-purple-100 text-sm ml-1">
                                            {formatPercentage(analytics.overview.growth_metrics?.tax_growth)} growth
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 bg-purple-400 bg-opacity-30 rounded-lg">
                                    <Target className="w-6 h-6" />
                                </div>
                            </div>
                        </div>


                        {/* NEW FINANCIAL CARDS */}
                        {/* 1. Total Value of Stake */}
                        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-100 text-sm font-medium">Total Stake Value</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.total_stake_value)}</p>
                                    <div className="flex items-center mt-2">
                                        {getGrowthIcon(analytics.overview.growth_metrics?.stake_growth)}
                                        <span className="text-indigo-100 text-sm ml-1">
                                            {formatPercentage(analytics.overview.growth_metrics?.stake_growth)} growth
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 bg-indigo-400 bg-opacity-30 rounded-lg">
                                    <Coins className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        {/* 2. Total Number of Bills */}
                        <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-cyan-100 text-sm font-medium">Total Bills Count</p>
                                    <p className="text-2xl font-bold">{formatNumber(analytics.overview.total_bills_count)}</p>
                                    <p className="text-cyan-100 text-sm mt-2">
                                        All bills generated
                                    </p>
                                </div>
                                <div className="p-3 bg-cyan-400 bg-opacity-30 rounded-lg">
                                    <Receipt className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        {/* 3. Outstanding Bills Value */}
                        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-teal-100 text-sm font-medium">Outstanding Bills Value</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.outstanding_bills_value)}</p>
                                    <p className="text-teal-100 text-sm mt-2">
                                        Unpaid bills amount
                                    </p>
                                </div>
                                <div className="p-3 bg-teal-400 bg-opacity-30 rounded-lg">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        {/* 4. Total Value of Bills Paid */}
                        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-emerald-100 text-sm font-medium">Bills Paid Value</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.paid_bills_value)}</p>
                                    <p className="text-emerald-100 text-sm mt-2">
                                        Paid bills amount
                                    </p>
                                </div>
                                <div className="p-3 bg-emerald-400 bg-opacity-30 rounded-lg">
                                    <CheckCircle className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        {/* 5. Total Value of Bills Pending */}
                        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-amber-100 text-sm font-medium">Bills Pending Value</p>
                                    <p className="text-2xl font-bold">{formatCurrency(analytics.overview.pending_bills_value)}</p>
                                    <p className="text-amber-100 text-sm mt-2">
                                        Unpaid bills amount
                                    </p>
                                </div>
                                <div className="p-3 bg-amber-400 bg-opacity-30 rounded-lg">
                                    <AlertCircle className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Tab Navigation */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
                        <div className="border-b border-gray-200">
                            <nav className="flex space-x-8 px-6" aria-label="Tabs">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setSelectedTab(tab.id)}
                                            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                                                selectedTab === tab.id
                                                    ? 'border-blue-500 text-blue-600'
                                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                        >
                                            <Icon className="w-4 h-4 mr-2" />
                                            {tab.name}
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="p-6">
                            {/* Tab Content */}
                            {selectedTab === 'overview' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-lg font-semibold text-blue-900">Key Performance Indicators</h3>
                                                <Activity className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 last:border-b-0">
                                                    <span className="text-blue-700 font-medium">Average Transaction</span>
                                                    <span className="font-bold text-blue-900">{formatCurrency(analytics.overview.average_transaction)}</span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 last:border-b-0">
                                                    <span className="text-blue-700 font-medium">Overall Tax Rate</span>
                                                    <span className="font-bold text-blue-900">{formatPercentage(analytics.overview.tax_rate)}</span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 last:border-b-0">
                                                    <span className="text-blue-700 font-medium">Active Operators</span>
                                                    <span className="font-bold text-blue-900">{formatNumber(analytics.overview.total_operators)}</span>
                                                </div>
                                                <div className="flex justify-between items-center py-2">
                                                    <span className="text-blue-700 font-medium">Total Transactions</span>
                                                    <span className="font-bold text-blue-900">{formatNumber(analytics.overview.total_transactions)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-lg font-semibold text-green-900">Revenue Projections</h3>
                                                <TrendingUp className="w-6 h-6 text-green-600" />
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center py-2 border-b border-green-200 last:border-b-0">
                                                    <span className="text-green-700 font-medium">Daily Average</span>
                                                    <span className="font-bold text-green-900">{formatCurrency(analytics.revenue_projections?.daily_average || 0)}</span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-green-200 last:border-b-0">
                                                    <span className="text-green-700 font-medium">Monthly Projection</span>
                                                    <span className="font-bold text-green-900">{formatCurrency(analytics.revenue_projections?.monthly_projection || 0)}</span>
                                                </div>
                                                <div className="flex justify-between items-center py-2">
                                                    <span className="text-green-700 font-medium">Yearly Projection</span>
                                                    <span className="font-bold text-green-900">{formatCurrency(analytics.revenue_projections?.yearly_projection || 0)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-lg font-semibold text-purple-900">Growth Metrics</h3>
                                                <Target className="w-6 h-6 text-purple-600" />
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center py-2 border-b border-purple-200 last:border-b-0">
                                                    <span className="text-purple-700 font-medium">Winnings Growth</span>
                                                    <span className={`font-bold ${analytics.overview.growth_metrics?.winnings_growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatPercentage(analytics.overview.growth_metrics?.winnings_growth || 0)}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-purple-200 last:border-b-0">
                                                    <span className="text-purple-700 font-medium">Tax Growth</span>
                                                    <span className={`font-bold ${analytics.overview.growth_metrics?.tax_growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatPercentage(analytics.overview.growth_metrics?.tax_growth || 0)}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center py-2">
                                                    <span className="text-purple-700 font-medium">Stake Growth</span>
                                                    <span className={`font-bold ${analytics.overview.growth_metrics?.stake_growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {formatPercentage(analytics.overview.growth_metrics?.stake_growth || 0)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('overview', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Withholding Tax Tab */}
                            {selectedTab === 'withholding_tax' && (
                                <div className="space-y-8">
                                    {/* Summary Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <Target className="w-8 h-8 text-green-600" />
                                                <span className="text-xs font-semibold text-green-600 bg-green-200 px-2 py-1 rounded-full">RATE</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-green-700 mb-1">Collection Rate</p>
                                                <p className="text-2xl font-bold text-green-900">
                                                    {formatPercentage(analytics.withholding_tax?.collection_rate || 0)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <TrendingUp className="w-8 h-8 text-blue-600" />
                                                <span className="text-xs font-semibold text-blue-600 bg-blue-200 px-2 py-1 rounded-full">AVG</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-blue-700 mb-1">Avg Tax per Transaction</p>
                                                <p className="text-2xl font-bold text-blue-900">
                                                    {formatCurrency(analytics.withholding_tax?.average_tax_per_transaction || 0)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <Activity className="w-8 h-8 text-purple-600" />
                                                <span className="text-xs font-semibold text-purple-600 bg-purple-200 px-2 py-1 rounded-full">COUNT</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-purple-700 mb-1">Total Tax Bills</p>
                                                <p className="text-2xl font-bold text-purple-900">
                                                    {formatNumber(analytics.withholding_tax?.total_tax_bills || 0)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <CreditCard className="w-8 h-8 text-orange-600" />
                                                <span className="text-xs font-semibold text-orange-600 bg-orange-200 px-2 py-1 rounded-full">TOTAL</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-orange-700 mb-1">Total Collected</p>
                                                <p className="text-2xl font-bold text-orange-900">
                                                    {formatCurrency(analytics.withholding_tax?.total_collected || 0)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Charts Section */}
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-lg font-semibold text-gray-900">Monthly Tax Collection Trend</h3>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                    <span className="text-sm text-gray-600">Tax Collected</span>
                                                </div>
                                            </div>
                                            {analytics.withholding_tax?.monthly_trends && analytics.withholding_tax.monthly_trends.length > 0 ? (
                                                <div className="h-80 w-full">
                                                    <Line
                                                        data={{
                                                            labels: analytics.withholding_tax.monthly_trends.map(item => item.month) || [],
                                                            datasets: [{
                                                                label: 'Tax Collected (₦)',
                                                                data: analytics.withholding_tax.monthly_trends.map(item => Math.max(0, parseFloat(item.total_tax) || 0)) || [],
                                                                borderColor: 'rgb(59, 130, 246)',
                                                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                                                tension: 0.3,
                                                                fill: true,
                                                                pointBackgroundColor: 'rgb(59, 130, 246)',
                                                                pointBorderColor: '#fff',
                                                                pointBorderWidth: 2,
                                                                pointRadius: 5,
                                                                pointHoverRadius: 7
                                                            }]
                                                        }}
                                                        options={{
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            interaction: {
                                                                intersect: false,
                                                                mode: 'index'
                                                            },
                                                            plugins: {
                                                                legend: { display: false },
                                                                title: { display: false },
                                                                tooltip: {
                                                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                                    titleColor: '#fff',
                                                                    bodyColor: '#fff',
                                                                    borderColor: 'rgb(59, 130, 246)',
                                                                    borderWidth: 1,
                                                                    callbacks: {
                                                                        label: function(context) {
                                                                            return 'Tax Collected: ₦' + new Intl.NumberFormat('en-NG').format(context.parsed.y);
                                                                        }
                                                                    }
                                                                }
                                                            },
                                                            scales: {
                                                                y: {
                                                                    beginAtZero: true,
                                                                    min: 0,
                                                                    grid: { 
                                                                        color: 'rgba(0,0,0,0.1)',
                                                                        drawBorder: false
                                                                    },
                                                                    ticks: {
                                                                        padding: 10,
                                                                        maxTicksLimit: 6,
                                                                        callback: function(value) {
                                                                            if (value >= 1000000) {
                                                                                return '₦' + (value / 1000000).toFixed(1) + 'M';
                                                                            } else if (value >= 1000) {
                                                                                return '₦' + (value / 1000).toFixed(0) + 'K';
                                                                            }
                                                                            return '₦' + new Intl.NumberFormat('en-NG').format(value);
                                                                        }
                                                                    }
                                                                },
                                                                x: {
                                                                    grid: { display: false },
                                                                    ticks: {
                                                                        padding: 10,
                                                                        maxRotation: 0
                                                                    }
                                                                }
                                                            },
                                                            elements: {
                                                                line: {
                                                                    borderWidth: 3
                                                                }
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center h-64 text-gray-500">
                                                    <div className="text-center">
                                                        <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                        <p>No trend data available</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-lg font-semibold text-gray-900">Tax Rate Distribution</h3>
                                                <div className="text-sm text-gray-600">Transaction Count</div>
                                            </div>
                                            {analytics.withholding_tax?.rate_distribution ? (
                                                <div className="h-80 w-full">
                                                    <Doughnut
                                                        data={{
                                                            labels: ['5% Rate', '10% Rate', 'Other Rates'],
                                                            datasets: [{
                                                                data: [
                                                                    analytics.withholding_tax.rate_distribution.rate_5 || 0,
                                                                    analytics.withholding_tax.rate_distribution.rate_10 || 0,
                                                                    analytics.withholding_tax.rate_distribution.other || 0
                                                                ],
                                                                backgroundColor: [
                                                                    'rgba(34, 197, 94, 0.8)',
                                                                    'rgba(59, 130, 246, 0.8)',
                                                                    'rgba(168, 85, 247, 0.8)'
                                                                ],
                                                                borderColor: [
                                                                    'rgba(34, 197, 94, 1)',
                                                                    'rgba(59, 130, 246, 1)',
                                                                    'rgba(168, 85, 247, 1)'
                                                                ],
                                                                borderWidth: 3,
                                                                hoverBorderWidth: 4
                                                            }]
                                                        }}
                                                        options={{
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            plugins: {
                                                                legend: { 
                                                                    position: 'bottom',
                                                                    labels: {
                                                                        padding: 20,
                                                                        usePointStyle: true,
                                                                        font: { size: 12 }
                                                                    }
                                                                }
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-center h-64 text-gray-500">
                                                    <div className="text-center">
                                                        <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                        <p>No distribution data available</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('withholding_tax', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                        <button
                                            onClick={() => exportData('withholding_tax', 'pdf')}
                                            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export PDF
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Operator Performance Tab */}
                            {selectedTab === 'operators' && (
                                <div className="space-y-8">
                                    {/* Performance Chart */}
                                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-xl font-semibold text-gray-900">Operator Performance Comparison</h3>
                                            <div className="flex items-center space-x-4">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                    <span className="text-sm text-gray-600">Total Winnings</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                    <span className="text-sm text-gray-600">Tax Collected</span>
                                                </div>
                                            </div>
                                        </div>
                                        {analytics.operators?.performance && analytics.operators.performance.length > 0 ? (
                                            <Bar
                                                data={{
                                                    labels: analytics.operators.performance.map(op => op.name) || [],
                                                    datasets: [
                                                        {
                                                            label: 'Total Winnings (₦)',
                                                            data: analytics.operators.performance.map(op => op.total_winnings) || [],
                                                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                                                            borderColor: 'rgba(59, 130, 246, 1)',
                                                            borderWidth: 2,
                                                            borderRadius: 6,
                                                            borderSkipped: false,
                                                        },
                                                        {
                                                            label: 'Tax Collected (₦)',
                                                            data: analytics.operators.performance.map(op => op.total_tax) || [],
                                                            backgroundColor: 'rgba(34, 197, 94, 0.8)',
                                                            borderColor: 'rgba(34, 197, 94, 1)',
                                                            borderWidth: 2,
                                                            borderRadius: 6,
                                                            borderSkipped: false,
                                                        }
                                                    ]
                                                }}
                                                options={{
                                                    responsive: true,
                                                    maintainAspectRatio: false,
                                                    plugins: {
                                                        legend: { 
                                                            display: false
                                                        },
                                                        tooltip: {
                                                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                                            titleColor: 'white',
                                                            bodyColor: 'white',
                                                            borderColor: 'rgba(255, 255, 255, 0.1)',
                                                            borderWidth: 1
                                                        }
                                                    },
                                                    scales: {
                                                        y: {
                                                            beginAtZero: true,
                                                            grid: { 
                                                                color: 'rgba(0,0,0,0.1)',
                                                                drawBorder: false
                                                            },
                                                            ticks: {
                                                                callback: function(value) {
                                                                    return '₦' + new Intl.NumberFormat('en-NG').format(value);
                                                                }
                                                            }
                                                        },
                                                        x: {
                                                            grid: { display: false },
                                                            ticks: {
                                                                maxRotation: 45,
                                                                minRotation: 0
                                                            }
                                                        }
                                                    }
                                                }}
                                                height={400}
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-64 text-gray-500">
                                                <div className="text-center">
                                                    <Building className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                    <p>No operator performance data available</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Top Performers Section */}
                                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-xl font-semibold text-gray-900">Top Performing Operators</h3>
                                            <div className="text-sm text-gray-600">Ranked by tax collection</div>
                                        </div>
                                        {analytics.operators?.top_performers && analytics.operators.top_performers.length > 0 ? (
                                            <div className="space-y-4">
                                                {analytics.operators.top_performers.slice(0, 8).map((operator, index) => (
                                                    <div key={operator.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200">
                                                        <div className="flex items-center space-x-4">
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg ${
                                                                index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 
                                                                index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' : 
                                                                index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600' : 
                                                                'bg-gradient-to-r from-blue-400 to-blue-600'
                                                            }`}>
                                                                {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-gray-900 text-lg">{operator.name}</p>
                                                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                                                    <span>{formatNumber(operator.transaction_count)} transactions</span>
                                                                    <span>•</span>
                                                                    <span>{formatNumber(operator.unique_taxpayers || 0)} unique taxpayers</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-bold text-xl text-gray-900">{formatCurrency(operator.total_tax)}</p>
                                                            <p className="text-sm text-gray-600">Tax collected</p>
                                                            <p className="text-xs text-gray-500 mt-1">Avg: {formatCurrency(operator.avg_winning_amount || 0)}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-center h-32 text-gray-500">
                                                <div className="text-center">
                                                    <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                    <p>No top performers data available</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('operators', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Transaction Trends Tab */}
                            {selectedTab === 'transaction_trends' && (
                                <div className="space-y-8">
                                    {/* Trend Summary Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <TrendingUp className="w-8 h-8 text-indigo-600" />
                                                <span className="text-xs font-semibold text-indigo-600 bg-indigo-200 px-2 py-1 rounded-full">PEAK</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-indigo-700 mb-1">Peak Hour</p>
                                                <p className="text-2xl font-bold text-indigo-900">
                                                    {analytics.transaction_trends?.trend_summary?.peak_hour?.hour || 'N/A'}
                                                </p>
                                                <p className="text-xs text-indigo-600 mt-1">
                                                    {formatNumber(analytics.transaction_trends?.trend_summary?.peak_hour?.transaction_count || 0)} transactions
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <Calendar className="w-8 h-8 text-pink-600" />
                                                <span className="text-xs font-semibold text-pink-600 bg-pink-200 px-2 py-1 rounded-full">DAY</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-pink-700 mb-1">Peak Day</p>
                                                <p className="text-2xl font-bold text-pink-900">
                                                    {analytics.transaction_trends?.trend_summary?.peak_day?.day_name || 'N/A'}
                                                </p>
                                                <p className="text-xs text-pink-600 mt-1">
                                                    {formatNumber(analytics.transaction_trends?.trend_summary?.peak_day?.transaction_count || 0)} transactions
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 border border-cyan-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <PieChart className="w-8 h-8 text-cyan-600" />
                                                <span className="text-xs font-semibold text-cyan-600 bg-cyan-200 px-2 py-1 rounded-full">SIZE</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-cyan-700 mb-1">Most Common Size</p>
                                                <p className="text-lg font-bold text-cyan-900">
                                                    {analytics.transaction_trends?.trend_summary?.most_common_size?.size_category || 'N/A'}
                                                </p>
                                                <p className="text-xs text-cyan-600 mt-1">
                                                    {formatNumber(analytics.transaction_trends?.trend_summary?.most_common_size?.transaction_count || 0)} transactions
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Charts Section */}
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-lg font-semibold text-gray-900">Hourly Transaction Pattern</h3>
                                                <div className="text-sm text-gray-600">24-hour cycle</div>
                                            </div>
                                            {analytics.transaction_trends?.hourly_pattern && analytics.transaction_trends.hourly_pattern.length > 0 ? (
                                                <Line
                                                    data={{
                                                        labels: analytics.transaction_trends.hourly_pattern.map(item => `${item.hour}:00`) || [],
                                                        datasets: [{
                                                            label: 'Transactions',
                                                            data: analytics.transaction_trends.hourly_pattern.map(item => item.transaction_count) || [],
                                                            borderColor: 'rgb(99, 102, 241)',
                                                            backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                                            tension: 0.4,
                                                            fill: true,
                                                            pointBackgroundColor: 'rgb(99, 102, 241)',
                                                            pointBorderColor: '#fff',
                                                            pointBorderWidth: 2,
                                                            pointRadius: 4
                                                        }]
                                                    }}
                                                    options={{
                                                        responsive: true,
                                                        maintainAspectRatio: false,
                                                        plugins: {
                                                            legend: { display: false }
                                                        },
                                                        scales: {
                                                            y: {
                                                                beginAtZero: true,
                                                                grid: { color: 'rgba(0,0,0,0.1)' }
                                                            },
                                                            x: {
                                                                grid: { display: false }
                                                            }
                                                        }
                                                    }}
                                                    height={300}
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-64 text-gray-500">
                                                    <div className="text-center">
                                                        <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                        <p>No hourly pattern data available</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-lg font-semibold text-gray-900">Transaction Size Distribution</h3>
                                                <div className="text-sm text-gray-600">By amount range</div>
                                            </div>
                                            {analytics.transaction_trends?.size_distribution && analytics.transaction_trends.size_distribution.length > 0 ? (
                                                <Doughnut
                                                    data={{
                                                        labels: analytics.transaction_trends.size_distribution.map(item => item.size_category) || [],
                                                        datasets: [{
                                                            data: analytics.transaction_trends.size_distribution.map(item => item.transaction_count) || [],
                                                            backgroundColor: [
                                                                'rgba(239, 68, 68, 0.8)',
                                                                'rgba(245, 101, 101, 0.8)',
                                                                'rgba(251, 146, 60, 0.8)',
                                                                'rgba(34, 197, 94, 0.8)',
                                                                'rgba(59, 130, 246, 0.8)',
                                                                'rgba(168, 85, 247, 0.8)'
                                                            ],
                                                            borderColor: [
                                                                'rgba(239, 68, 68, 1)',
                                                                'rgba(245, 101, 101, 1)',
                                                                'rgba(251, 146, 60, 1)',
                                                                'rgba(34, 197, 94, 1)',
                                                                'rgba(59, 130, 246, 1)',
                                                                'rgba(168, 85, 247, 1)'
                                                            ],
                                                            borderWidth: 3
                                                        }]
                                                    }}
                                                    options={{
                                                        responsive: true,
                                                        maintainAspectRatio: false,
                                                        plugins: {
                                                            legend: { 
                                                                position: 'bottom',
                                                                labels: {
                                                                    padding: 15,
                                                                    usePointStyle: true,
                                                                    font: { size: 11 }
                                                                }
                                                            }
                                                        }
                                                    }}
                                                    height={300}
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-64 text-gray-500">
                                                    <div className="text-center">
                                                        <PieChart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                                        <p>No size distribution data available</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('transaction_trends', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Compliance Tab */}
                            {selectedTab === 'compliance' && (
                                <div className="space-y-8">
                                    {/* Compliance Overview Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <CheckCircle className="w-8 h-8 text-green-600" />
                                                <span className="text-xs font-semibold text-green-600 bg-green-200 px-2 py-1 rounded-full">RATE</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-green-700 mb-1">Compliance Rate</p>
                                                <p className="text-2xl font-bold text-green-900">
                                                    {formatPercentage(analytics.compliance_metrics?.compliance_rate || 0)}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <AlertCircle className="w-8 h-8 text-red-600" />
                                                <span className="text-xs font-semibold text-red-600 bg-red-200 px-2 py-1 rounded-full">OVERDUE</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-red-700 mb-1">Overdue Bills</p>
                                                <p className="text-2xl font-bold text-red-900">
                                                    {formatNumber(analytics.compliance_metrics?.overdue_bills || 0)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <Clock className="w-8 h-8 text-blue-600" />
                                                <span className="text-xs font-semibold text-blue-600 bg-blue-200 px-2 py-1 rounded-full">AVG</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-blue-700 mb-1">Avg Payment Time</p>
                                                <p className="text-2xl font-bold text-blue-900">
                                                    {analytics.compliance_metrics?.avg_payment_days || 0} days
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <FileText className="w-8 h-8 text-purple-600" />
                                                <span className="text-xs font-semibold text-purple-600 bg-purple-200 px-2 py-1 rounded-full">AUDIT</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-purple-700 mb-1">Audit Score</p>
                                                <p className="text-2xl font-bold text-purple-900">
                                                    {analytics.compliance_metrics?.audit_score || 0}/100
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Compliance Details */}
                                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-6">Compliance Status Overview</h3>
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                            <div>
                                                <h4 className="text-lg font-medium text-gray-800 mb-4">Payment Timeliness</h4>
                                                {analytics.compliance_metrics?.payment_timeliness && analytics.compliance_metrics.payment_timeliness.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {analytics.compliance_metrics.payment_timeliness.map((item, index) => (
                                                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                                <span className="font-medium text-gray-700">{item.category}</span>
                                                                <div className="flex items-center space-x-3">
                                                                    <span className="text-sm text-gray-600">{formatNumber(item.count)} bills</span>
                                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                                        item.category === 'On Time' ? 'bg-green-100 text-green-800' :
                                                                        item.category === 'Late' ? 'bg-yellow-100 text-yellow-800' :
                                                                        'bg-red-100 text-red-800'
                                                                    }`}>
                                                                        {formatPercentage(item.percentage)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8 text-gray-500">
                                                        <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                                        <p>No payment timeliness data available</p>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <div>
                                                <h4 className="text-lg font-medium text-gray-800 mb-4">Compliance Actions</h4>
                                                <div className="space-y-4">
                                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                        <div className="flex items-center mb-2">
                                                            <FileText className="w-5 h-5 text-blue-600 mr-2" />
                                                            <span className="font-medium text-blue-800">Generate Compliance Report</span>
                                                        </div>
                                                        <p className="text-sm text-blue-600 mb-3">Export detailed compliance analysis</p>
                                                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                                                            Generate Report
                                                        </button>
                                                    </div>
                                                    
                                                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                        <div className="flex items-center mb-2">
                                                            <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
                                                            <span className="font-medium text-yellow-800">Send Reminders</span>
                                                        </div>
                                                        <p className="text-sm text-yellow-600 mb-3">Notify operators with overdue bills</p>
                                                        <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                                                            Send Reminders
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('compliance', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center shadow-lg hover:shadow-xl"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Geographical Tab */}
                            {selectedTab === 'geographical' && (
                                <div className="space-y-8">
                                    <div className="text-center py-16">
                                        <div className="max-w-md mx-auto">
                                            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6">
                                                <MapPin className="w-10 h-10 text-blue-600" />
                                            </div>
                                            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Geographical Analytics</h3>
                                            <p className="text-gray-600 mb-6">Location-based analytics and regional performance insights will be displayed here.</p>
                                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                                                <p className="text-sm text-blue-800">
                                                    <strong>Coming Soon:</strong> Interactive maps, regional performance comparisons, and location-based compliance metrics.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => exportData('geographical', 'csv')}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center mx-auto shadow-lg hover:shadow-xl"
                                            >
                                                <Download className="w-4 h-4 mr-2" />
                                                Export Available Data
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
