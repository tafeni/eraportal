import React from 'react';
import { Head } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';

// Import icons from Lucide React for consistent styling
import { 
  Building, 
  Users, 
  CheckCircle, 
  TrendingUp, 
  Calendar, 
  BarChart2, 
  Activity 
} from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';

// Enhanced StatCard with gradient background and better styling
const StatCard = ({ title, value, icon, color, secondaryColor }) => (
  <div className="bg-white overflow-hidden shadow-lg rounded-xl transition-all duration-200 hover:shadow-xl border border-gray-100">
    <div className={`p-6 bg-gradient-to-r ${color} ${secondaryColor}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0 rounded-full p-3 bg-white bg-opacity-30">
          <div className="h-7 w-7 text-white" aria-hidden="true">
            {icon}
          </div>
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-white text-opacity-80 truncate">{title}</dt>
            <dd>
              <div className="text-2xl font-bold text-white">{value}</div>
            </dd>
          </dl>
        </div>
      </div>
    </div>
  </div>
);

// Transaction item component for better list styling
const TransactionItem = ({ transaction }) => (
  <li className="py-4 px-2 hover:bg-gray-50 rounded-lg transition-colors duration-150">
    <div className="flex items-center space-x-4">
      <div className="flex-shrink-0">
        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
          <NairaIcon className="h-5 w-5 text-primary-600" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {transaction.taxpayer_name}
        </p>
        <p className="text-xs text-gray-500 truncate">
          {transaction.transaction_date}
        </p>
      </div>
      <div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          ₦{transaction.tax_amount}
        </span>
      </div>
    </div>
  </li>
);

// Operator item component for better list styling
const OperatorItem = ({ operator }) => (
  <li className="py-4 px-2 hover:bg-gray-50 rounded-lg transition-colors duration-150">
    <div className="flex items-center space-x-4">
      <div className="flex-shrink-0">
        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
          <Building className="h-5 w-5 text-indigo-600" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {operator.name}
        </p>
        <p className="text-xs text-gray-500 truncate">
          {operator.rc_number}
        </p>
      </div>
      <div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
          ₦{operator.transactions_sum_tax_amount}
        </span>
      </div>
    </div>
  </li>
);

const Dashboard = ({ stats, recentTransactions, topOperators, monthlyCollection }) => {
  // Provide default values for props to prevent rendering errors
  const safeStats = stats || {
    totalTaxCollected: '0.00',
    operatorsCount: 0,
    taxpayersCount: 0,
    complianceRate: '0%'
  };
  
  const safeRecentTransactions = recentTransactions || [];
  const safeTopOperators = topOperators || [];
  
  return (
    <MainLayout title="Dashboard">
      <Head title="Dashboard" />
      
      {/* Welcome Section */}
      <div className="mb-8 bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome to GTP Portal Dashboard</h1>
        <p className="mt-2 text-primary-100">Monitor tax collection, compliance, and operator performance at a glance</p>
      </div>
      
      {/* Stats Cards */}
      <div className="mt-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Total Tax Collected" 
            value={`₦${safeStats.totalTaxCollected}`}
            icon={<NairaIcon />} 
            color="from-green-500" 
            secondaryColor="to-green-700" 
          />
          <StatCard 
            title="Registered Operators" 
            value={safeStats.operatorsCount} 
            icon={<Building />} 
            color="from-blue-500" 
            secondaryColor="to-blue-700" 
          />
          <StatCard 
            title="Registered Taxpayers" 
            value={safeStats.taxpayersCount} 
            icon={<Users />} 
            color="from-indigo-500" 
            secondaryColor="to-indigo-700" 
          />
          <StatCard 
            title="Compliance Rate" 
            value={safeStats.complianceRate} 
            icon={<CheckCircle />} 
            color="from-purple-500" 
            secondaryColor="to-purple-700" 
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-primary-600 to-primary-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-white">Recent Transactions</h3>
              <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full">
                Last 7 days
              </span>
            </div>
          </div>
          <div className="px-6 py-5">
            {safeRecentTransactions.length > 0 ? (
              <div className="flow-root">
                <ul className="divide-y divide-gray-200">
                  {safeRecentTransactions.map((transaction) => (
                    <TransactionItem key={transaction.id} transaction={transaction} />
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-10">
                <NairaIcon className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">No recent transactions</p>
                <button className="mt-3 px-4 py-2 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700 transition-colors">
                  Create Transaction
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Top Operators */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-indigo-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-white">Top Operators</h3>
              <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full">
                By Revenue
              </span>
            </div>
          </div>
          <div className="px-6 py-5">
            {safeTopOperators.length > 0 ? (
              <div className="flow-root">
                <ul className="divide-y divide-gray-200">
                  {safeTopOperators.map((operator) => (
                    <OperatorItem key={operator.id} operator={operator} />
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-10">
                <Building className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">No operators data available</p>
                <button className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 transition-colors">
                  Add Operator
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compliance Chart */}
      <div className="mt-8">
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-purple-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg leading-6 font-medium text-white">Compliance Overview</h3>
              <div className="flex space-x-2">
                <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  Monthly
                </span>
                <span className="bg-white bg-opacity-30 text-white text-xs px-3 py-1 rounded-full flex items-center">
                  <BarChart2 className="h-3 w-3 mr-1" />
                  Trend
                </span>
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="h-64 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center">
              <div className="text-center">
                <Activity className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">Compliance trend visualization</p>
                <p className="text-xs text-gray-400 mt-1">Connect to analytics API to display real-time data</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                <p className="text-xs text-green-700 font-medium">Compliant</p>
                <p className="text-lg font-bold text-green-800">68%</p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                <p className="text-xs text-yellow-700 font-medium">Pending</p>
                <p className="text-lg font-bold text-yellow-800">22%</p>
              </div>
              <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                <p className="text-xs text-red-700 font-medium">Non-compliant</p>
                <p className="text-lg font-bold text-red-800">10%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Dashboard;
