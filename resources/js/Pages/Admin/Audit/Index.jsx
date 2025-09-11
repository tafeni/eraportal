import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function AuditIndex({ auditData }) {
    const [activeTab, setActiveTab] = useState('overview');

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 2
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getComplianceColor = (rate) => {
        if (rate >= 90) return 'text-green-600 bg-green-100';
        if (rate >= 70) return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'text-green-600 bg-green-100';
            case 'pending': return 'text-yellow-600 bg-yellow-100';
            case 'overdue': return 'text-red-600 bg-red-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Tax Audit & Compliance" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
                            <h1 className="text-3xl font-bold mb-2">Tax Audit & Compliance Dashboard</h1>
                            <p className="text-blue-100">Monitor tax compliance, audit activities, and operator performance</p>
                        </div>
                    </div>

                    {/* Overview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                                    <p className="text-2xl font-semibold text-gray-900">{auditData.overview.total_transactions.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Compliance Rate</p>
                                    <p className="text-2xl font-semibold text-gray-900">{auditData.overview.compliance_rate}%</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                            <div className="flex items-center">
                                <div className="p-2 bg-yellow-100 rounded-lg">
                                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Pending Bills</p>
                                    <p className="text-2xl font-semibold text-gray-900">{auditData.overview.pending_tax_bills}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
                            <div className="flex items-center">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Overdue Bills</p>
                                    <p className="text-2xl font-semibold text-gray-900">{auditData.overview.overdue_tax_bills}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="mb-6">
                        <div className="border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8">
                                {[
                                    { id: 'overview', name: 'Overview', icon: '📊' },
                                    { id: 'operators', name: 'Operator Compliance', icon: '🏢' },
                                    { id: 'activities', name: 'Audit Trail', icon: '📋' },
                                    { id: 'trends', name: 'Compliance Trends', icon: '📈' },
                                    { id: 'risks', name: 'Risk Assessment', icon: '⚠️' }
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`${
                                            activeTab === tab.id
                                                ? 'border-blue-500 text-blue-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                                    >
                                        <span>{tab.icon}</span>
                                        <span>{tab.name}</span>
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Tax Collection Summary */}
                            <div className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax Collection Summary</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Total Tax Collected</span>
                                        <span className="font-semibold text-green-600">
                                            {formatCurrency(auditData.tax_summary.total_tax_collected)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Pending Tax Amount</span>
                                        <span className="font-semibold text-yellow-600">
                                            {formatCurrency(auditData.tax_summary.pending_tax_amount)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">This Month</span>
                                        <span className="font-semibold text-blue-600">
                                            {formatCurrency(auditData.tax_summary.this_month_collected)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Last Month</span>
                                        <span className="font-semibold text-gray-600">
                                            {formatCurrency(auditData.tax_summary.last_month_collected)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Bill Status Distribution */}
                            <div className="bg-white rounded-lg shadow p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill Status Distribution</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="w-4 h-4 bg-green-500 rounded mr-3"></div>
                                            <span className="text-gray-600">Paid Bills</span>
                                        </div>
                                        <span className="font-semibold">{auditData.overview.paid_tax_bills}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="w-4 h-4 bg-yellow-500 rounded mr-3"></div>
                                            <span className="text-gray-600">Pending Bills</span>
                                        </div>
                                        <span className="font-semibold">{auditData.overview.pending_tax_bills}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="w-4 h-4 bg-red-500 rounded mr-3"></div>
                                            <span className="text-gray-600">Overdue Bills</span>
                                        </div>
                                        <span className="font-semibold">{auditData.overview.overdue_tax_bills}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'operators' && (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900">Operator Compliance Analysis</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Operator</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">License</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transactions</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tax Bills</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Compliance Rate</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tax Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                    {auditData.operators.map((operator) => (
                                        <tr key={operator.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">{operator.name}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {operator.license}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {operator.total_transactions}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{operator.paid_bills}/{operator.total_bills}</div>
                                                <div className="text-xs text-gray-500">
                                                    {operator.pending_bills} pending
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getComplianceColor(operator.compliance_rate)}`}>
                                                        {operator.compliance_rate}%
                                                    </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{formatCurrency(operator.paid_tax_amount)}</div>
                                                <div className="text-xs text-gray-500">
                                                    of {formatCurrency(operator.total_tax_amount)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(operator.status)}`}>
                                                        {operator.status}
                                                    </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'activities' && (
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900">Recent Audit Activities</h3>
                            </div>
                            <div className="p-6">
                                <div className="flow-root">
                                    <ul className="-mb-8">
                                        {auditData.recent_activities.map((activity, activityIdx) => (
                                            <li key={activity.id}>
                                                <div className="relative pb-8">
                                                    {activityIdx !== auditData.recent_activities.length - 1 ? (
                                                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                    ) : null}
                                                    <div className="relative flex space-x-3">
                                                        <div>
                                                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                                                                activity.type === 'transaction' ? 'bg-blue-500' : 'bg-green-500'
                                                            }`}>
                                                                {activity.type === 'transaction' ? (
                                                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                                                    </svg>
                                                                ) : (
                                                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                                    </svg>
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                            <div>
                                                                <p className="text-sm text-gray-500">
                                                                    {activity.description}
                                                                </p>
                                                                <div className="mt-1 flex items-center space-x-4 text-xs text-gray-500">
                                                                    <span>Amount: {formatCurrency(activity.amount)}</span>
                                                                    <span className={`px-2 py-1 rounded-full ${getStatusColor(activity.status)}`}>
                                                                        {activity.status}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="text-right text-sm whitespace-nowrap text-gray-500">
                                                                {formatDate(activity.created_at)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'trends' && (
                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Compliance Trends</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full">
                                    <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-2 px-4 font-medium text-gray-900">Month</th>
                                        <th className="text-left py-2 px-4 font-medium text-gray-900">Total Bills</th>
                                        <th className="text-left py-2 px-4 font-medium text-gray-900">Paid Bills</th>
                                        <th className="text-left py-2 px-4 font-medium text-gray-900">Compliance Rate</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {auditData.monthly_trends.map((trend, index) => (
                                        <tr key={index} className="border-b border-gray-100">
                                            <td className="py-3 px-4 text-gray-900">{trend.month}</td>
                                            <td className="py-3 px-4 text-gray-600">{trend.total_bills}</td>
                                            <td className="py-3 px-4 text-gray-600">{trend.paid_bills}</td>
                                            <td className="py-3 px-4">
                                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getComplianceColor(trend.compliance_rate)}`}>
                                                        {trend.compliance_rate}%
                                                    </span>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'risks' && (
                        <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900">High-Risk Operators</h3>
                                <p className="text-sm text-gray-600">Operators with compliance rates below 80%</p>
                            </div>
                            <div className="p-6">
                                {auditData.risk_operators.length > 0 ? (
                                    <div className="space-y-4">
                                        {auditData.risk_operators.map((operator) => (
                                            <div key={operator.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900">{operator.name}</h4>
                                                        <p className="text-sm text-gray-600">License: {operator.license}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-2xl font-bold text-red-600">{operator.compliance_rate}%</span>
                                                        <p className="text-sm text-gray-600">Compliance Rate</p>
                                                    </div>
                                                </div>
                                                <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                                                    <div>
                                                        <span className="text-gray-600">Total Bills:</span>
                                                        <span className="ml-1 font-medium">{operator.total_bills}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-600">Pending:</span>
                                                        <span className="ml-1 font-medium text-red-600">{operator.pending_bills}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-600">Outstanding:</span>
                                                        <span className="ml-1 font-medium">{formatCurrency(operator.total_tax_amount - operator.paid_tax_amount)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <svg className="mx-auto h-12 w-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No High-Risk Operators</h3>
                                        <p className="mt-1 text-sm text-gray-500">All operators are maintaining good compliance rates.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
