import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { 
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    Calendar,
    TrendingUp,
    DollarSign,
    Receipt,
    Eye,
    Download
} from 'lucide-react';

export default function TaxpayerTransactions({ taxpayer, transactions, stats, operator }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleExport = () => {
        // Create export URL
        const exportUrl = `/operator/transactions/${taxpayer.id}/export`;
        
        // Open export URL in new window to trigger download
        window.open(exportUrl, '_blank');
    };

    return (
        <AuthenticatedLayout>
            <Head title={`${taxpayer.first_name} ${taxpayer.last_name} - Transactions`} />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Header with Back Button */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <Link
                                        href="/operator/taxpayers"
                                        className="mr-4 p-2 rounded-lg bg-blue-500 hover:bg-blue-600 transition-colors"
                                    >
                                        <ArrowLeft className="h-5 w-5" />
                                    </Link>
                                    <div>
                                        <h1 className="text-2xl font-bold flex items-center">
                                            <User className="mr-3 h-8 w-8" />
                                            {taxpayer.first_name} {taxpayer.last_name}
                                        </h1>
                                        <p className="mt-2 text-blue-100">
                                            Taxpayer Profile & Transaction History
                                        </p>
                                    </div>
                                </div>
                                <div className="flex space-x-3">
                                    <button 
                                        onClick={handleExport}
                                        className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg flex items-center transition-colors"
                                    >
                                        <Download className="h-4 w-4 mr-2" />
                                        Export
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Taxpayer Profile Card */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Taxpayer Information</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <User className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Full Name</p>
                                        <p className="text-lg font-semibold text-gray-900">
                                            {taxpayer.first_name} {taxpayer.middle_name} {taxpayer.last_name}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                                        <CreditCard className="h-6 w-6 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Tax ID</p>
                                        <p className="text-lg font-semibold text-gray-900">
                                            {taxpayer.tax_id || (
                                                <span className="text-orange-600 text-sm">Not Assigned</span>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {taxpayer.email && (
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                                            <Mail className="h-6 w-6 text-purple-600" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Email</p>
                                            <p className="text-sm text-gray-900">{taxpayer.email}</p>
                                        </div>
                                    </div>
                                )}

                                {taxpayer.phone && (
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                                            <Phone className="h-6 w-6 text-orange-600" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Phone</p>
                                            <p className="text-sm text-gray-900">{taxpayer.phone}</p>
                                        </div>
                                    </div>
                                )}

                                {taxpayer.address && (
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                                            <MapPin className="h-6 w-6 text-red-600" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Address</p>
                                            <p className="text-sm text-gray-900">{taxpayer.address}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center">
                                    <div className="flex-shrink-0 h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center">
                                        <Calendar className="h-6 w-6 text-gray-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Registration Date</p>
                                        <p className="text-sm text-gray-900">
                                            {formatDate(taxpayer.registration_date)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transaction Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                                        <Receipt className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.total_transactions}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-green-100 text-green-600">
                                        <TrendingUp className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Winnings</p>
                                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total_winnings)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-orange-100 text-orange-600">
                                        <DollarSign className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Bets</p>
                                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total_bet)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="p-3 rounded-full bg-red-100 text-red-600">
                                        <Receipt className="h-6 w-6" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Tax</p>
                                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total_tax)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-medium text-gray-900">Transaction History</h3>
                        </div>
                        
                        {transactions.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Transaction Reference
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Bet Amount
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Winning Amount
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tax Amount
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {transactions.data.map((transaction) => (
                                            <tr key={transaction.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {transaction.transaction_reference}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {formatDate(transaction.transaction_date)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {formatCurrency(transaction.bet_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-green-600">
                                                        {formatCurrency(transaction.winning_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-red-600">
                                                        {formatCurrency(transaction.tax_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <Link
                                                        href={`/operator/transactions/transaction/${transaction.id}`}
                                                        className="text-blue-600 hover:text-blue-900 flex items-center"
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <Receipt className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    This taxpayer has no transaction records with your operator.
                                </p>
                            </div>
                        )}

                        {/* Pagination */}
                        {transactions.links && transactions.data.length > 0 && (
                            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {transactions.prev_page_url && (
                                            <Link
                                                href={transactions.prev_page_url}
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Previous
                                            </Link>
                                        )}
                                        {transactions.next_page_url && (
                                            <Link
                                                href={transactions.next_page_url}
                                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                            >
                                                Next
                                            </Link>
                                        )}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-gray-700">
                                                Showing <span className="font-medium">{transactions.from}</span> to{' '}
                                                <span className="font-medium">{transactions.to}</span> of{' '}
                                                <span className="font-medium">{transactions.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                {transactions.links.map((link, index) => (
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
                                                            index === transactions.links.length - 1 ? 'rounded-r-md' : ''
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
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
