import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    Users, 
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
    Zap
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

    // Debug logging to check data
    console.log('Analytics Page Data:', { analytics, operators, taxpayers, filters, dateRange });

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
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                >
                                    <Filter className="w-4 h-4 mr-2" />
                                    Filters
                                </button>
                                <button
                                    onClick={applyFilters}
                                    disabled={isLoading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                                    Refresh
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Filters Panel */}
                    {showFilters && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Operator</label>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Amount</label>
                                    <input
                                        type="number"
                                        placeholder="Minimum amount"
                                        value={activeFilters.min_amount || ''}
                                        onChange={(e) => handleFilterChange('min_amount', e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={applyFilters}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Overview Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

                        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-orange-100 text-sm font-medium">Active Taxpayers</p>
                                    <p className="text-2xl font-bold">{formatNumber(analytics.overview.active_taxpayers)}</p>
                                    <p className="text-orange-100 text-sm mt-2">
                                        Tax Rate: {formatPercentage(analytics.overview.tax_rate)}
                                    </p>
                                </div>
                                <div className="p-3 bg-orange-400 bg-opacity-30 rounded-lg">
                                    <Users className="w-6 h-6" />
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
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Performance Indicators</h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Average Transaction Value</span>
                                                    <span className="font-semibold">{formatCurrency(analytics.overview.average_transaction)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Overall Tax Rate</span>
                                                    <span className="font-semibold">{formatPercentage(analytics.overview.tax_rate)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Total Operators</span>
                                                    <span className="font-semibold">{formatNumber(analytics.overview.total_operators)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Projections</h3>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Daily Average</span>
                                                    <span className="font-semibold">{formatCurrency(analytics.revenue_projections.daily_average)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Monthly Projection</span>
                                                    <span className="font-semibold">{formatCurrency(analytics.revenue_projections.monthly_projection)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600">Yearly Projection</span>
                                                    <span className="font-semibold">{formatCurrency(analytics.revenue_projections.yearly_projection)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('overview', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Withholding Tax Tab */}
                            {selectedTab === 'withholding_tax' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="bg-white border border-gray-200 rounded-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Tax Collection Trend</h3>
                                            <Line
                                                data={{
                                                    labels: analytics.withholding_tax?.monthly_trends?.map(item => item.month) || [],
                                                    datasets: [{
                                                        label: 'Tax Collected (₦)',
                                                        data: analytics.withholding_tax?.monthly_trends?.map(item => item.total_tax) || [],
                                                        borderColor: 'rgb(59, 130, 246)',
                                                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                                        tension: 0.4,
                                                        fill: true
                                                    }]
                                                }}
                                                options={{
                                                    responsive: true,
                                                    plugins: {
                                                        legend: { position: 'top' },
                                                        title: { display: false }
                                                    },
                                                    scales: {
                                                        y: {
                                                            beginAtZero: true,
                                                            ticks: {
                                                                callback: function(value) {
                                                                    return '₦' + new Intl.NumberFormat('en-NG').format(value);
                                                                }
                                                            }
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>
                                        
                                        <div className="bg-white border border-gray-200 rounded-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax Rate Distribution</h3>
                                            <Doughnut
                                                data={{
                                                    labels: ['5% Rate', '10% Rate', 'Other Rates'],
                                                    datasets: [{
                                                        data: [
                                                            analytics.withholding_tax?.rate_distribution?.rate_5 || 0,
                                                            analytics.withholding_tax?.rate_distribution?.rate_10 || 0,
                                                            analytics.withholding_tax?.rate_distribution?.other || 0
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
                                                        borderWidth: 2
                                                    }]
                                                }}
                                                options={{
                                                    responsive: true,
                                                    plugins: {
                                                        legend: { position: 'bottom' }
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                            <div className="flex items-center">
                                                <Target className="w-8 h-8 text-green-600 mr-3" />
                                                <div>
                                                    <p className="text-sm font-medium text-green-800">Collection Rate</p>
                                                    <p className="text-2xl font-bold text-green-900">
                                                        {formatPercentage(analytics.withholding_tax?.collection_rate)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex items-center">
                                                <TrendingUp className="w-8 h-8 text-blue-600 mr-3" />
                                                <div>
                                                    <p className="text-sm font-medium text-blue-800">Average Tax per Transaction</p>
                                                    <p className="text-2xl font-bold text-blue-900">
                                                        {formatCurrency(analytics.withholding_tax?.average_tax_per_transaction)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                            <div className="flex items-center">
                                                <Activity className="w-8 h-8 text-purple-600 mr-3" />
                                                <div>
                                                    <p className="text-sm font-medium text-purple-800">Total Tax Bills</p>
                                                    <p className="text-2xl font-bold text-purple-900">
                                                        {formatNumber(analytics.withholding_tax?.total_tax_bills)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('withholding_tax', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                        <button
                                            onClick={() => exportData('withholding_tax', 'pdf')}
                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export PDF
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Operators Tab */}
                            {selectedTab === 'operators' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="bg-white border border-gray-200 rounded-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Operator Performance Comparison</h3>
                                            <Bar
                                                data={{
                                                    labels: analytics.operators?.performance?.map(op => op.name) || [],
                                                    datasets: [
                                                        {
                                                            label: 'Total Winnings (₦)',
                                                            data: analytics.operators?.performance?.map(op => op.total_winnings) || [],
                                                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                                                            borderColor: 'rgba(59, 130, 246, 1)',
                                                            borderWidth: 1
                                                        },
                                                        {
                                                            label: 'Tax Collected (₦)',
                                                            data: analytics.operators?.performance?.map(op => op.total_tax) || [],
                                                            backgroundColor: 'rgba(34, 197, 94, 0.8)',
                                                            borderColor: 'rgba(34, 197, 94, 1)',
                                                            borderWidth: 1
                                                        }
                                                    ]
                                                }}
                                                options={{
                                                    responsive: true,
                                                    plugins: {
                                                        legend: { position: 'top' }
                                                    },
                                                    scales: {
                                                        y: {
                                                            beginAtZero: true,
                                                            ticks: {
                                                                callback: function(value) {
                                                                    return '₦' + new Intl.NumberFormat('en-NG').format(value);
                                                                }
                                                            }
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>
                                        
                                        <div className="bg-white border border-gray-200 rounded-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Operators</h3>
                                            <div className="space-y-4">
                                                {analytics.operators?.top_performers?.slice(0, 5).map((operator, index) => (
                                                    <div key={operator.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                        <div className="flex items-center">
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold mr-3 ${
                                                                index === 0 ? 'bg-yellow-500' : 
                                                                index === 1 ? 'bg-gray-400' : 
                                                                index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                                                            }`}>
                                                                {index + 1}
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-gray-900">{operator.name}</p>
                                                                <p className="text-sm text-gray-600">{formatNumber(operator.transaction_count)} transactions</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-semibold text-gray-900">{formatCurrency(operator.total_tax)}</p>
                                                            <p className="text-sm text-gray-600">Tax collected</p>
                                                        </div>
                                                    </div>
                                                )) || []}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => exportData('operators', 'csv')}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Export CSV
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Other tabs placeholder */}
                            {!['overview', 'withholding_tax', 'operators'].includes(selectedTab) && (
                                <div className="text-center py-12">
                                    <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">{tabs.find(t => t.id === selectedTab)?.name} Analytics</h3>
                                    <p className="text-gray-500">Detailed analytics for {tabs.find(t => t.id === selectedTab)?.name.toLowerCase()} will be displayed here.</p>
                                    <button
                                        onClick={() => exportData(selectedTab, 'csv')}
                                        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center mx-auto"
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        Export Data
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
