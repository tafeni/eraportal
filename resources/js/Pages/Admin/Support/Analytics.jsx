import React from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { 
    ArrowLeft, 
    TrendingUp, 
    Clock, 
    Users, 
    BarChart3, 
    PieChart, 
    Calendar,
    Award,
    Target,
    Activity
} from 'lucide-react';

export default function Analytics({ analytics }) {
    const formatChartData = (data) => {
        return data.map(item => ({
            name: item.status || item.priority || item.category || item.month,
            value: item.count || item.ticket_count
        }));
    };

    const getStatusColor = (status) => {
        const colors = {
            open: '#ef4444',
            in_progress: '#f59e0b',
            resolved: '#10b981',
            closed: '#6b7280'
        };
        return colors[status] || '#6b7280';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            low: '#3b82f6',
            medium: '#f59e0b',
            high: '#f97316',
            urgent: '#ef4444'
        };
        return colors[priority] || '#6b7280';
    };

    return (
        <MainLayout>
            <Head title="Support Analytics" />
            
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <Link
                                    href={route('admin.support.index')}
                                    className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </Link>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Support Analytics</h1>
                                    <p className="mt-2 text-gray-600">Comprehensive insights into support ticket performance</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-100 text-sm font-medium">Resolution Time</p>
                                    <p className="text-2xl font-bold">{analytics.resolution_times?.average || '0 hours'}</p>
                                    <p className="text-blue-100 text-xs mt-1">Average</p>
                                </div>
                                <div className="p-3 bg-blue-400 bg-opacity-30 rounded-lg">
                                    <Clock className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-green-100 text-sm font-medium">Fastest Resolution</p>
                                    <p className="text-2xl font-bold">{analytics.resolution_times?.fastest || '0 hours'}</p>
                                    <p className="text-green-100 text-xs mt-1">Best Performance</p>
                                </div>
                                <div className="p-3 bg-green-400 bg-opacity-30 rounded-lg">
                                    <Award className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-purple-100 text-sm font-medium">Median Resolution</p>
                                    <p className="text-2xl font-bold">{analytics.resolution_times?.median || '0 hours'}</p>
                                    <p className="text-purple-100 text-xs mt-1">Typical Time</p>
                                </div>
                                <div className="p-3 bg-purple-400 bg-opacity-30 rounded-lg">
                                    <Target className="w-6 h-6" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-sm p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-orange-100 text-sm font-medium">Active Operators</p>
                                    <p className="text-2xl font-bold">{analytics.top_operators?.length || 0}</p>
                                    <p className="text-orange-100 text-xs mt-1">With Tickets</p>
                                </div>
                                <div className="p-3 bg-orange-400 bg-opacity-30 rounded-lg">
                                    <Users className="w-6 h-6" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Tickets by Status */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                    <PieChart className="w-5 h-5 mr-2 text-blue-600" />
                                    Tickets by Status
                                </h3>
                            </div>
                            
                            <div className="space-y-4">
                                {analytics.tickets_by_status?.map((item) => (
                                    <div key={item.status} className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div 
                                                className="w-4 h-4 rounded-full"
                                                style={{ backgroundColor: getStatusColor(item.status) }}
                                            ></div>
                                            <span className="text-sm font-medium text-gray-900 capitalize">
                                                {item.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-bold text-gray-900">{item.count}</span>
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="h-2 rounded-full"
                                                    style={{ 
                                                        backgroundColor: getStatusColor(item.status),
                                                        width: `${(item.count / Math.max(...analytics.tickets_by_status.map(s => s.count))) * 100}%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tickets by Priority */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                    <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                                    Tickets by Priority
                                </h3>
                            </div>
                            
                            <div className="space-y-4">
                                {analytics.tickets_by_priority?.map((item) => (
                                    <div key={item.priority} className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div 
                                                className="w-4 h-4 rounded-full"
                                                style={{ backgroundColor: getPriorityColor(item.priority) }}
                                            ></div>
                                            <span className="text-sm font-medium text-gray-900 capitalize">
                                                {item.priority}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-bold text-gray-900">{item.count}</span>
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="h-2 rounded-full"
                                                    style={{ 
                                                        backgroundColor: getPriorityColor(item.priority),
                                                        width: `${(item.count / Math.max(...analytics.tickets_by_priority.map(p => p.count))) * 100}%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Tickets by Category */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-green-600" />
                                    Tickets by Category
                                </h3>
                            </div>
                            
                            <div className="space-y-4">
                                {analytics.tickets_by_category?.map((item, index) => (
                                    <div key={item.category} className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div 
                                                className="w-4 h-4 rounded-full bg-gradient-to-r"
                                                style={{ 
                                                    background: `linear-gradient(45deg, hsl(${index * 60}, 70%, 60%), hsl(${index * 60 + 30}, 70%, 50%))`
                                                }}
                                            ></div>
                                            <span className="text-sm font-medium text-gray-900 capitalize">
                                                {item.category}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-bold text-gray-900">{item.count}</span>
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="h-2 rounded-full"
                                                    style={{ 
                                                        background: `linear-gradient(45deg, hsl(${index * 60}, 70%, 60%), hsl(${index * 60 + 30}, 70%, 50%))`,
                                                        width: `${(item.count / Math.max(...analytics.tickets_by_category.map(c => c.count))) * 100}%`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Monthly Trend */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                    <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
                                    Monthly Trend (Last 12 Months)
                                </h3>
                            </div>
                            
                            <div className="space-y-3">
                                {analytics.tickets_by_month?.map((item, index) => (
                                    <div key={item.month} className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <span className="text-sm font-medium text-gray-900 w-16">
                                                {new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2 flex-1 ml-4">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
                                                    style={{ 
                                                        width: `${(item.count / Math.max(...analytics.tickets_by_month.map(m => m.count))) * 100}%`
                                                    }}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-bold text-gray-900 w-8 text-right">{item.count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Top Operators */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                <TrendingUp className="w-5 h-5 mr-2 text-orange-600" />
                                Top Operators by Ticket Volume
                            </h3>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 px-4 font-medium text-gray-900">Rank</th>
                                        <th className="text-left py-3 px-4 font-medium text-gray-900">Operator</th>
                                        <th className="text-left py-3 px-4 font-medium text-gray-900">Tickets</th>
                                        <th className="text-left py-3 px-4 font-medium text-gray-900">Volume</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {analytics.top_operators?.map((operator, index) => (
                                        <tr key={operator.operator_id} className="hover:bg-gray-50">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center">
                                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                                                        index === 0 ? 'bg-yellow-500' : 
                                                        index === 1 ? 'bg-gray-400' : 
                                                        index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                                                    }`}>
                                                        {index + 1}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="font-medium text-gray-900">
                                                    {operator.operator?.name || 'Unknown Operator'}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className="text-sm font-bold text-gray-900">
                                                    {operator.ticket_count}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-24">
                                                        <div 
                                                            className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
                                                            style={{ 
                                                                width: `${(operator.ticket_count / Math.max(...analytics.top_operators.map(o => o.ticket_count))) * 100}%`
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Resolution Time Details */}
                    <div className="mt-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <Clock className="w-5 h-5 mr-2 text-blue-600" />
                            Resolution Time Analysis
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600 mb-1">
                                    {analytics.resolution_times?.average || '0 hours'}
                                </div>
                                <div className="text-sm text-gray-600">Average Time</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600 mb-1">
                                    {analytics.resolution_times?.fastest || '0 hours'}
                                </div>
                                <div className="text-sm text-gray-600">Fastest Resolution</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600 mb-1">
                                    {analytics.resolution_times?.median || '0 hours'}
                                </div>
                                <div className="text-sm text-gray-600">Median Time</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600 mb-1">
                                    {analytics.resolution_times?.slowest || '0 hours'}
                                </div>
                                <div className="text-sm text-gray-600">Slowest Resolution</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
