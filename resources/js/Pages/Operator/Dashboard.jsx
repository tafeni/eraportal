import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, Users, FileText, CreditCard, AlertCircle, Eye, Download } from 'lucide-react';
import axios from 'axios';

export default function Dashboard({
    auth,
    operator,
    stats,
    recentTransactions,
    topWinners,
    trendsData,
    pendingBills,
    period
}) {
    const [selectedPeriod, setSelectedPeriod] = useState(period);

    const handlePeriodChange = (newPeriod) => {
        setSelectedPeriod(newPeriod);
        router.get('/operator/dashboard', { period: newPeriod }, { preserveState: true });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const formatNumber = (number) => {
        return new Intl.NumberFormat('en-NG').format(number || 0);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Operator Dashboard
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Welcome back, {operator.CoyRemitterName} ({operator.rc_number})
                        </p>
                    </div>
                    <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="daily">Today</SelectItem>
                            <SelectItem value="weekly">This Week</SelectItem>
                            <SelectItem value="monthly">This Month</SelectItem>
                            <SelectItem value="yearly">This Year</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            }
        >
            <Head title="Operator Dashboard" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Winnings</CardTitle>
                                <TrendingUp className="h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(stats.totalWinnings)}</div>
                                <p className="text-xs opacity-80 mt-1">
                                    {formatNumber(stats.totalTransactions)} transactions
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Tax Amount</CardTitle>
                                <CreditCard className="h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatCurrency(stats.totalTaxAmount)}</div>
                                <p className="text-xs opacity-80 mt-1">
                                    5% withholding tax (WHT)
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Unique Punters</CardTitle>
                                <Users className="h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{formatNumber(stats.uniquePunters)}</div>
                                <p className="text-xs opacity-80 mt-1">
                                    Active winners
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
                                <FileText className="h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.complianceRate}%</div>
                                <p className="text-xs opacity-80 mt-1">
                                    Tax bill payments
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <AlertCircle className="h-5 w-5" />
                                <span>Quick Actions</span>
                            </CardTitle>
                            <CardDescription>Manage your tax compliance</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Link
                                    href={route('operator.transactions.index')}
                                    className="flex items-center justify-center p-4 bg-gradient-to-br from-green-100 to-green-200 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="text-center">
                                        <Eye className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                        <p className="text-sm font-medium text-green-800">View Transactions</p>
                                    </div>
                                </Link>

                                <Link
                                    href={route('operator.tax-bills.create')}
                                    className="flex items-center justify-center p-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="text-center">
                                        <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                                        <p className="text-sm font-medium text-blue-800">Create Tax Bill</p>
                                    </div>
                                </Link>

                                <Link
                                    href={route('operator.tax-bills.index')}
                                    className="flex items-center justify-center p-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="text-center">
                                        <CreditCard className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                                        <p className="text-sm font-medium text-purple-800">
                                            View Bills
                                            {pendingBills > 0 && (
                                                <Badge className="ml-2 bg-red-500">{pendingBills}</Badge>
                                            )}
                                        </p>
                                    </div>
                                </Link>

                                <form method="GET" action={route('operator.dashboard.export')} className="m-0 p-0">
                                    <input type="hidden" name="period" value={selectedPeriod} />
                                    <button 
                                        type="submit"
                                        className="flex items-center justify-center p-4 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer w-full border-0"
                                    >
                                        <div className="text-center">
                                            <Download className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                                            <p className="text-sm font-medium text-orange-800">Export Report</p>
                                        </div>
                                    </button>
                                </form>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Winnings Trend</CardTitle>
                                <CardDescription>Daily winnings and tax over time</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={trendsData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="label" />
                                        <YAxis />
                                        <Tooltip formatter={(value) => formatCurrency(value)} />
                                        <Line type="monotone" dataKey="winnings" stroke="#10b981" strokeWidth={2} />
                                        <Line type="monotone" dataKey="tax" stroke="#3b82f6" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Transaction Volume</CardTitle>
                                <CardDescription>Number of transactions per day</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={trendsData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="label" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="transactions" fill="#8b5cf6" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Recent Transactions and Top Winners */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Recent Transactions</CardTitle>
                                    <CardDescription>Latest winning records</CardDescription>
                                </div>
                                <Link
                                    href={route('operator.transactions.index')}
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                >
                                    View All
                                </Link>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {recentTransactions.length > 0 ? recentTransactions.map((transaction) => (
                                        <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div className="flex-1">
                                                <p className="font-medium text-sm">{transaction.punter_full_name || `${transaction.taxpayer?.first_name} ${transaction.taxpayer?.last_name}`}</p>
                                                <p className="text-xs text-gray-500">{transaction.transaction_reference}</p>
                                                <p className="text-xs text-gray-400">{new Date(transaction.transaction_date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-green-600">{formatCurrency(transaction.winning_amount)}</p>
                                                <p className="text-xs text-gray-500">Tax: {formatCurrency(transaction.tax_amount)}</p>
                                            </div>
                                        </div>
                                    )) : (
                                        <p className="text-gray-500 text-center py-8">No recent transactions</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Top Winners</CardTitle>
                                <CardDescription>Highest winning punters this period</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {topWinners.length > 0 ? topWinners.map((winner, index) => (
                                        <div key={winner.taxpayer_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{winner.punter_full_name}</p>
                                                    <p className="text-xs text-gray-500">{winner.punter_email}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-green-600">{formatCurrency(winner.total_winnings)}</p>
                                                <p className="text-xs text-gray-500">{winner.win_count} wins</p>
                                            </div>
                                        </div>
                                    )) : (
                                        <p className="text-gray-500 text-center py-8">No winners this period</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
