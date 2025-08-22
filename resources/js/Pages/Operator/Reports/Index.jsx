import React, { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Calendar, Download, FileText, BarChart, PieChart, TrendingUp, DollarSign, Receipt, CreditCard, AlertCircle, CheckCircle, Filter, Search, RefreshCw, X } from 'lucide-react';
import { format } from 'date-fns';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  LineElement,
  PointElement,
  Title, 
  Tooltip, 
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  LineElement,
  PointElement,
  Title, 
  Tooltip, 
  Legend,
  ArcElement
);

export default function Index({ auth, operator, stats, chartData, filters }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeChart, setActiveChart] = useState('transactions');
  const [showQueryTool, setShowQueryTool] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { data, setData, post, processing, errors } = useForm({
    report_type: 'transactions',
    date_from: format(new Date().setDate(1), 'yyyy-MM-dd'),
    date_to: format(new Date(), 'yyyy-MM-dd'),
  });

  // Query tool form state
  const [queryFilters, setQueryFilters] = useState({
    date_from: filters?.date_from || format(new Date().setDate(1), 'yyyy-MM-dd'),
    date_to: filters?.date_to || format(new Date(), 'yyyy-MM-dd'),
    transaction_status: filters?.transaction_status || 'all',
    bill_status: filters?.bill_status || 'all',
    period_type: filters?.period_type || 'custom'
  });

  // Format currency with proper Naira formatting
  const formatNaira = (amount) => {
    if (!amount || amount === 0) return '₦0.00';
    return `₦${Number(amount).toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Handle query filter changes
  const handleFilterChange = (key, value) => {
    setQueryFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle period type quick selection
  const handlePeriodChange = (periodType) => {
    const today = new Date();
    let dateFrom, dateTo;

    switch (periodType) {
      case 'today':
        dateFrom = dateTo = format(today, 'yyyy-MM-dd');
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        dateFrom = dateTo = format(yesterday, 'yyyy-MM-dd');
        break;
      case 'this_week':
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        dateFrom = format(startOfWeek, 'yyyy-MM-dd');
        dateTo = format(today, 'yyyy-MM-dd');
        break;
      case 'this_month':
        dateFrom = format(new Date(today.getFullYear(), today.getMonth(), 1), 'yyyy-MM-dd');
        dateTo = format(today, 'yyyy-MM-dd');
        break;
      case 'last_month':
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        dateFrom = format(lastMonth, 'yyyy-MM-dd');
        dateTo = format(lastMonthEnd, 'yyyy-MM-dd');
        break;
      case 'this_year':
        dateFrom = format(new Date(today.getFullYear(), 0, 1), 'yyyy-MM-dd');
        dateTo = format(today, 'yyyy-MM-dd');
        break;
      case 'custom':
      default:
        return; // Don't change dates for custom
    }

    setQueryFilters(prev => ({
      ...prev,
      period_type: periodType,
      date_from: dateFrom,
      date_to: dateTo
    }));
  };

  // Apply filters and refresh data
  const applyFilters = () => {
    setIsLoading(true);
    router.get(route('operator.reports.index'), queryFilters, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => {
        setIsLoading(false);
        setShowQueryTool(false);
      }
    });
  };

  // Reset filters to default
  const resetFilters = () => {
    const defaultFilters = {
      date_from: format(new Date().setDate(1), 'yyyy-MM-dd'),
      date_to: format(new Date(), 'yyyy-MM-dd'),
      transaction_status: 'all',
      bill_status: 'all',
      period_type: 'custom'
    };
    setQueryFilters(defaultFilters);
    setIsLoading(true);
    router.get(route('operator.reports.index'), defaultFilters, {
      preserveState: true,
      preserveScroll: true,
      onFinish: () => {
        setIsLoading(false);
        setShowQueryTool(false);
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    post(route('operator.reports.generate'));
  };

  // Chart configurations
  const transactionChartData = {
    labels: chartData.months,
    datasets: [
      {
        label: 'Transactions',
        data: chartData.transactionCounts,
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  };

  const winningsChartData = {
    labels: chartData.months,
    datasets: [
      {
        label: 'Winnings (₦)',
        data: chartData.winningAmounts,
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
        tension: 0.4,
      },
    ],
  };

  const taxChartData = {
    labels: chartData.months,
    datasets: [
      {
        label: 'Tax Collected (₦)',
        data: chartData.taxAmounts,
        backgroundColor: 'rgba(139, 92, 246, 0.5)',
        borderColor: 'rgb(139, 92, 246)',
        borderWidth: 1,
        tension: 0.4,
      },
    ],
  };

  const distributionChartData = {
    labels: ['Winnings', 'Tax Collected'],
    datasets: [
      {
        data: [
          stats.totalWinnings - stats.totalTaxCollected,
          stats.totalTaxCollected
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',
          'rgba(139, 92, 246, 0.7)',
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: activeChart === 'transactions' ? 'Monthly Transactions' : 
              activeChart === 'winnings' ? 'Monthly Winnings' : 
              activeChart === 'tax' ? 'Monthly Tax Collection' : 
              'Revenue Distribution',
      },
    },
    scales: activeChart !== 'distribution' ? {
      y: {
        beginAtZero: true,
      },
    } : {},
  };

  const renderChart = () => {
    switch (activeChart) {
      case 'transactions':
        return <Bar data={transactionChartData} options={chartOptions} />;
      case 'winnings':
        return <Line data={winningsChartData} options={chartOptions} />;
      case 'tax':
        return <Line data={taxChartData} options={chartOptions} />;
      case 'distribution':
        return <Pie data={distributionChartData} options={chartOptions} />;
      default:
        return <Bar data={transactionChartData} options={chartOptions} />;
    }
  };

  return (
    <AuthenticatedLayout
      user={auth.user}
      header={
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-xl text-gray-800 leading-tight">Reports & Analytics</h2>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={route('operator.dashboard')}>
                Dashboard
              </Link>
            </Button>
          </div>
        </div>
      }
    >
      <Head title="Reports & Analytics" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
          {/* Query Tool */}
          <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-medium text-gray-900">Financial Metrics Query Tool</h3>
                  {(filters?.date_from || filters?.transaction_status !== 'all' || filters?.bill_status !== 'all') && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Filtered
                    </span>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowQueryTool(!showQueryTool)}
                    className="flex items-center"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    {showQueryTool ? 'Hide Filters' : 'Show Filters'}
                  </Button>
                  {(filters?.date_from || filters?.transaction_status !== 'all' || filters?.bill_status !== 'all') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFilters}
                      disabled={isLoading}
                      className="flex items-center text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>

              {showQueryTool && (
                <div className="border-t pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {/* Period Type Quick Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Quick Period</label>
                      <select
                        value={queryFilters.period_type}
                        onChange={(e) => handlePeriodChange(e.target.value)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="custom">Custom Range</option>
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="this_week">This Week</option>
                        <option value="this_month">This Month</option>
                        <option value="last_month">Last Month</option>
                        <option value="this_year">This Year</option>
                      </select>
                    </div>

                    {/* Date From */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                      <input
                        type="date"
                        value={queryFilters.date_from}
                        onChange={(e) => handleFilterChange('date_from', e.target.value)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    {/* Date To */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                      <input
                        type="date"
                        value={queryFilters.date_to}
                        onChange={(e) => handleFilterChange('date_to', e.target.value)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    {/* Transaction Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Transaction Status</label>
                      <select
                        value={queryFilters.transaction_status}
                        onChange={(e) => handleFilterChange('transaction_status', e.target.value)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="all">All Transactions</option>
                        <option value="pending">Pending</option>
                        <option value="billed">Billed</option>
                        <option value="paid">Paid</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    {/* Bill Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Bill Status</label>
                      <select
                        value={queryFilters.bill_status}
                        onChange={(e) => handleFilterChange('bill_status', e.target.value)}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="all">All Bills</option>
                        <option value="pending">Pending Bills</option>
                        <option value="paid">Paid Bills</option>
                        <option value="overdue">Overdue Bills</option>
                      </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-end space-x-2 md:col-span-3">
                      <Button
                        onClick={applyFilters}
                        disabled={isLoading}
                        className="flex items-center"
                      >
                        {isLoading ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4 mr-2" />
                        )}
                        {isLoading ? 'Applying...' : 'Apply Filters'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={resetFilters}
                        disabled={isLoading}
                        className="flex items-center"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Reset
                      </Button>
                    </div>
                  </div>

                  {/* Current Filter Summary */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">
                      <strong>Current Query:</strong> {' '}
                      Showing data from <strong>{format(new Date(queryFilters.date_from), 'MMM dd, yyyy')}</strong> to{' '}
                      <strong>{format(new Date(queryFilters.date_to), 'MMM dd, yyyy')}</strong>
                      {queryFilters.transaction_status !== 'all' && (
                        <span> • Transaction Status: <strong>{queryFilters.transaction_status}</strong></span>
                      )}
                      {queryFilters.bill_status !== 'all' && (
                        <span> • Bill Status: <strong>{queryFilters.bill_status}</strong></span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-blue-600">Total Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalTransactions.toLocaleString()}</div>
                <p className="text-xs text-blue-600 mt-1">All time transaction count</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-green-600">Total Winnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNaira(stats.totalWinnings)}</div>
                <p className="text-xs text-green-600 mt-1">All time winning amount</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-purple-600">Tax Collected</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNaira(stats.totalTaxCollected)}</div>
                <p className="text-xs text-purple-600 mt-1">All time tax amount</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-amber-600">Pending Bills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pendingBills}</div>
                <p className="text-xs text-amber-600 mt-1">Awaiting payment</p>
              </CardContent>
            </Card>
          </div>

          {/* Additional Financial Metrics */}
          <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Financial Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {/* Total Stake Value */}
                <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-indigo-600 flex items-center">
                      <DollarSign className="h-4 w-4 mr-2" />
                      Total Stake Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-indigo-900">{formatNaira(stats.totalStakeValue)}</div>
                    <p className="text-xs text-indigo-600 mt-1">Total bet amount</p>
                  </CardContent>
                </Card>

                {/* Total Bills Count */}
                <Card className="bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-cyan-600 flex items-center">
                      <Receipt className="h-4 w-4 mr-2" />
                      Total Bills
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-cyan-900">{stats.totalBillsCount?.toLocaleString() || '0'}</div>
                    <p className="text-xs text-cyan-600 mt-1">All bills generated</p>
                  </CardContent>
                </Card>

                {/* Total Bills Value */}
                <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-teal-600 flex items-center">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Total Bills Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-teal-900">{formatNaira(stats.totalBillsValue)}</div>
                    <p className="text-xs text-teal-600 mt-1">All bills amount</p>
                  </CardContent>
                </Card>

                {/* Paid Bills Value */}
                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-emerald-600 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Bills Paid
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-900">{formatNaira(stats.paidBillsValue)}</div>
                    <p className="text-xs text-emerald-600 mt-1">Paid bills amount</p>
                  </CardContent>
                </Card>

                {/* Pending Bills Value */}
                <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-orange-600 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-2" />
                      Bills Pending
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-900">{formatNaira(stats.pendingBillsValue)}</div>
                    <p className="text-xs text-orange-600 mt-1">Unpaid bills amount</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`py-4 px-6 font-medium text-sm border-b-2 ${
                    activeTab === 'overview'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('generate')}
                  className={`py-4 px-6 font-medium text-sm border-b-2 ${
                    activeTab === 'generate'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Generate Report
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">Monthly Activity Overview</h3>
                    <div className="flex space-x-2">
                      <Button 
                        variant={activeChart === 'transactions' ? 'default' : 'outline'} 
                        size="sm"
                        onClick={() => setActiveChart('transactions')}
                      >
                        Transactions
                      </Button>
                      <Button 
                        variant={activeChart === 'winnings' ? 'default' : 'outline'} 
                        size="sm"
                        onClick={() => setActiveChart('winnings')}
                      >
                        Winnings
                      </Button>
                      <Button 
                        variant={activeChart === 'tax' ? 'default' : 'outline'} 
                        size="sm"
                        onClick={() => setActiveChart('tax')}
                      >
                        Tax
                      </Button>
                      <Button 
                        variant={activeChart === 'distribution' ? 'default' : 'outline'} 
                        size="sm"
                        onClick={() => setActiveChart('distribution')}
                      >
                        Distribution
                      </Button>
                    </div>
                  </div>
                  
                  <div className="h-80 bg-gray-50 rounded-lg border border-gray-200 p-4">
                    {renderChart()}
                  </div>
                  
                  <p className="text-sm text-gray-600">
                    This chart shows your {activeChart === 'transactions' ? 'transaction count' : 
                                          activeChart === 'winnings' ? 'winning amounts' : 
                                          activeChart === 'tax' ? 'tax collection' : 
                                          'revenue distribution'} for the current year. 
                    Use the buttons above to switch between different metrics.
                  </p>
                </div>
              )}

              {activeTab === 'generate' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">Generate Custom Report</h3>
                  <p className="text-gray-600">
                    Select report parameters to generate a custom report for your business needs.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="report_type" className="block text-sm font-medium text-gray-700 mb-1">
                          Report Type
                        </label>
                        <select
                          id="report_type"
                          name="report_type"
                          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                          value={data.report_type}
                          onChange={(e) => setData('report_type', e.target.value)}
                        >
                          <option value="transactions">Transactions Report</option>
                          <option value="tax_bills">Tax Bills Report</option>
                          <option value="compliance">Compliance Report</option>
                        </select>
                        {errors.report_type && <p className="text-red-500 text-xs mt-1">{errors.report_type}</p>}
                      </div>

                      <div>
                        <label htmlFor="date_from" className="block text-sm font-medium text-gray-700 mb-1">
                          From Date
                        </label>
                        <input
                          type="date"
                          id="date_from"
                          name="date_from"
                          className="mt-1 block w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 rounded-md shadow-sm"
                          value={data.date_from}
                          onChange={(e) => setData('date_from', e.target.value)}
                        />
                        {errors.date_from && <p className="text-red-500 text-xs mt-1">{errors.date_from}</p>}
                      </div>

                      <div>
                        <label htmlFor="date_to" className="block text-sm font-medium text-gray-700 mb-1">
                          To Date
                        </label>
                        <input
                          type="date"
                          id="date_to"
                          name="date_to"
                          className="mt-1 block w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 rounded-md shadow-sm"
                          value={data.date_to}
                          onChange={(e) => setData('date_to', e.target.value)}
                        />
                        {errors.date_to && <p className="text-red-500 text-xs mt-1">{errors.date_to}</p>}
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" disabled={processing}>
                        Generate Report
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Quick Reports */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-blue-500" />
                  Monthly Summary
                </CardTitle>
                <CardDescription>Current month transaction summary</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-gray-600">
                <p>View a summary of all transactions and tax collections for the current month.</p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('operator.reports.monthly-summary')}>
                    <FileText className="h-4 w-4 mr-2" />
                    View Report
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                  Tax Compliance
                </CardTitle>
                <CardDescription>Tax compliance status report</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-gray-600">
                <p>Check your current tax compliance status and any pending obligations.</p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('operator.reports.tax-compliance')}>
                    <FileText className="h-4 w-4 mr-2" />
                    View Report
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="h-5 w-5 mr-2 text-purple-500" />
                  Annual Overview
                </CardTitle>
                <CardDescription>Year-to-date performance</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-gray-600">
                <p>Comprehensive annual report showing year-to-date performance metrics.</p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('operator.reports.annual-overview')}>
                    <Download className="h-4 w-4 mr-2" />
                    View Report
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
