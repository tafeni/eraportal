import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
  BarChart,
  FileText,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  PieChart,
  FileText as FileSpreadsheet,
  FileText as FilePdf,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

// Format currency with Naira sign
const formatCurrency = (amount) => {
  return amount ? `â‚¦${amount.toLocaleString('en-NG')}` : 'â‚¦0';
};

// Report Card Component
const ReportCard = ({ title, icon, description, buttonText, buttonAction, color }) => (
  <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-200 hover:shadow-xl">
    <div className={`p-6 bg-gradient-to-r ${color}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <div className="bg-white bg-opacity-30 p-2 rounded-full">
          {icon}
        </div>
      </div>
      <p className="mt-2 text-white text-opacity-80 text-sm">{description}</p>
    </div>
    <div className="p-4">
      <button
        onClick={buttonAction}
        className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg flex items-center justify-center transition-colors duration-200"
      >
        {buttonText}
      </button>
    </div>
  </div>
);

// Recent Report Item Component
const RecentReportItem = ({ report }) => {
  // Define status colors
  const statusColors = {
    'Completed': 'bg-green-100 text-green-800',
    'Processing': 'bg-blue-100 text-blue-800',
    'Failed': 'bg-red-100 text-red-800',
    'Pending': 'bg-yellow-100 text-yellow-800'
  };

  // Define type icons
  const typeIcons = {
    'Financial': <BarChart className="h-4 w-4" />,
    'Compliance': <PieChart className="h-4 w-4" />,
    'Performance': <TrendingUp className="h-4 w-4" />,
    'Forecast': <TrendingUp className="h-4 w-4" />
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-100 p-2 rounded-lg">
            {typeIcons[report.type] || <FileText className="h-4 w-4 text-indigo-600" />}
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{report.title}</h4>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs text-gray-500 flex items-center">
                <Calendar className="h-3 w-3 mr-1" />
                {report.generated_at}
              </span>
              <span className={`text-xs px-2 py-1 rounded-full ${statusColors[report.status]}`}>
                {report.status}
              </span>
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
            <FilePdf className="h-4 w-4 text-gray-600" />
          </button>
          <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
            <FileSpreadsheet className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Operator Performance Item Component
const OperatorPerformanceItem = ({ operator }) => {
  // Define trend icons and colors
  const trendIcons = {
    'up': <ArrowUpRight className="h-4 w-4 text-green-600" />,
    'down': <ArrowDownRight className="h-4 w-4 text-red-600" />,
    'stable': <Minus className="h-4 w-4 text-yellow-600" />
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900">{operator.name}</h4>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
              {operator.compliance}% Compliance
            </span>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              {operator.taxpayers} Taxpayers
            </span>
          </div>
        </div>
        <div className="flex items-center">
          <div className="text-right mr-3">
            <p className="text-lg font-bold text-gray-900">{formatCurrency(operator.revenue)}</p>
            <div className="flex items-center justify-end">
              {trendIcons[operator.trend]}
              <span className="text-xs ml-1">
                {operator.trend === 'up' ? 'Increasing' : operator.trend === 'down' ? 'Decreasing' : 'Stable'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Index = ({ revenueData, complianceData, operatorPerformance, recentReports }) => {
  const [dateRange, setDateRange] = useState('year');
  const [reportType, setReportType] = useState('all');

  // Filter handlers
  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
  };

  const handleReportTypeChange = (e) => {
    setReportType(e.target.value);
  };

  // Generate report handler
  const handleGenerateReport = (type) => {
    console.log(`Generating ${type} report...`);
    // This would typically trigger a backend request
  };

  return (
    <AuthenticatedLayout title="Reports">
      <Head title="Reports" />

      {/* Header Section */}
      <div className="mb-8 bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-2xl font-bold">Reports Dashboard</h1>
        <p className="mt-2 text-indigo-100">Generate and analyze comprehensive reports on tax collection and compliance</p>
      </div>

      {/* Filters Section */}
      <div className="mb-8 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Report Filters
          </h2>
          <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
            <div className="relative">
              <select
                value={dateRange}
                onChange={handleDateRangeChange}
                className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
                <option value="custom">Custom Range</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
            <div className="relative">
              <select
                value={reportType}
                onChange={handleReportTypeChange}
                className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Reports</option>
                <option value="financial">Financial</option>
                <option value="compliance">Compliance</option>
                <option value="performance">Performance</option>
                <option value="forecast">Forecast</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center">
              <Download className="h-4 w-4 mr-2" />
              Export All
            </button>
          </div>
        </div>
      </div>

      {/* Report Types Grid */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ReportCard
          title="Financial Reports"
          icon={<BarChart className="h-6 w-6 text-white" />}
          description="Revenue collection and financial performance analysis"
          buttonText="Generate Financial Report"
          buttonAction={() => handleGenerateReport('financial')}
          color="from-green-500 to-green-700"
        />
        <ReportCard
          title="Compliance Reports"
          icon={<PieChart className="h-6 w-6 text-white" />}
          description="Tax compliance rates and regulatory adherence"
          buttonText="Generate Compliance Report"
          buttonAction={() => handleGenerateReport('compliance')}
          color="from-blue-500 to-blue-700"
        />
        <ReportCard
          title="Operator Performance"
          icon={<TrendingUp className="h-6 w-6 text-white" />}
          description="Operator revenue and compliance metrics"
          buttonText="Generate Performance Report"
          buttonAction={() => handleGenerateReport('performance')}
          color="from-purple-500 to-purple-700"
        />
        <ReportCard
          title="Forecast Reports"
          icon={<TrendingUp className="h-6 w-6 text-white" />}
          description="Predictive analysis and revenue forecasting"
          buttonText="Generate Forecast Report"
          buttonAction={() => handleGenerateReport('forecast')}
          color="from-indigo-500 to-indigo-700"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Reports */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-indigo-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-white">Recent Reports</h3>
                <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full">
                  Last 30 days
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentReports && recentReports.length > 0 ? (
                  recentReports.map((report) => (
                    <RecentReportItem key={report.id} report={report} />
                  ))
                ) : (
                  <div className="text-center py-10">
                    <FileText className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-2 text-gray-500">No recent reports</p>
                    <button className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 transition-colors">
                      Generate New Report
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Operator Performance */}
        <div>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-purple-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-white">Top Operators</h3>
                <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full">
                  By Revenue
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {operatorPerformance && operatorPerformance.length > 0 ? (
                  operatorPerformance.map((operator, index) => (
                    <OperatorPerformanceItem key={index} operator={operator} />
                  ))
                ) : (
                  <div className="text-center py-10">
                    <TrendingUp className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-2 text-gray-500">No operator data available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart Section */}
      <div className="mt-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-green-600 to-green-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-white">Revenue Collection Trends</h3>
              <div className="flex space-x-2">
                <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  Annual
                </span>
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="h-64 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center">
              <div className="text-center">
                <BarChart className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">Revenue trend visualization</p>
                <p className="text-xs text-gray-400 mt-1">
                  {revenueData ? 'Data available for charting' : 'No data available for the selected period'}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                <p className="text-xs text-green-700 font-medium">Total Revenue</p>
                <p className="text-lg font-bold text-green-800">{formatCurrency(240000000)}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <p className="text-xs text-blue-700 font-medium">Average Monthly</p>
                <p className="text-lg font-bold text-blue-800">{formatCurrency(20000000)}</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                <p className="text-xs text-purple-700 font-medium">Growth Rate</p>
                <p className="text-lg font-bold text-purple-800">+12.5%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default Index;
