import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import {
    ArrowLeft,
    User,
    CreditCard,
    Calendar,
    FileText,
    Phone,
    Mail,
    MapPin,
    Shield,
    Briefcase,
    Hash,
    CheckCircle,
    XCircle,
    Clock,
    AlertTriangle,
    History,
    TrendingUp,
    DollarSign,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

// Custom Naira Icon Component
const NairaIcon = ({ className = "h-5 w-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 4V8H5V10H7V14H5V16H7V20H9V16H11.5L15 20H17.5L13.5 15.5H15V13.5H12.5L15 10H17.5L13.5 6H11.5L9 9.5V4H7ZM9 11.5V10H11L9 11.5ZM9 14V12.5L11 14H9Z"/>
    </svg>
);

export default function TransactionShow({
    auth,
    transaction,
    operator,
    validationResult,
    punterTransactions,
    punterSummary
}) {
    const [isValidating, setIsValidating] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Pagination logic
    const totalPages = punterTransactions ? Math.ceil(punterTransactions.length / itemsPerPage) : 0;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentTransactions = punterTransactions ? punterTransactions.slice(startIndex, endIndex) : [];

    const goToPage = (page) => {
        setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    };

    const validateTaxpayer = async () => {
        setIsValidating(true);
        try {
            const response = await fetch(route('operator.transactions.validate-taxpayer', transaction.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
            });

            const result = await response.json();

            if (result.success) {
                router.reload();
            } else {
                alert(`Validation failed: ${result.message}`);
            }
        } catch (error) {
            alert('Failed to validate taxpayer. Please try again.');
        } finally {
            setIsValidating(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const getStatusBadgeColor = (status) => {
        switch (status) {
            case 'processed': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'billed': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getValidationIcon = (isValid) => {
        if (isValid === null || isValid === undefined) {
            return <Clock className="h-5 w-5 text-gray-500" />;
        }
        return isValid ?
            <CheckCircle className="h-5 w-5 text-green-500" /> :
            <XCircle className="h-5 w-5 text-red-500" />;
    };

    const getValidationStatus = (isValid) => {
        if (isValid === null || isValid === undefined) {
            return { text: 'Not Validated', color: 'bg-gray-100 text-gray-800' };
        }
        return isValid ?
            { text: 'Valid', color: 'bg-green-100 text-green-800' } :
            { text: 'Invalid', color: 'bg-red-100 text-red-800' };
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center space-x-4">
                    <Link
                        href={route('operator.transactions.index')}
                        className="text-gray-600 hover:text-gray-800"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Transaction Details
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            {transaction.transaction_reference}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Transaction ${transaction.transaction_reference}`} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                            <CardDescription>
                                Available actions for this transaction
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-3">
                                {/*{!validationResult && (
                                    <Button
                                        onClick={validateTaxpayer}
                                        disabled={isValidating}
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        {isValidating ? 'Validating...' : 'Validate Taxpayer'}
                                    </Button>
                                )}

                                {transaction.status === 'processed' && (
                                    <Button
                                        onClick={() => router.get(route('operator.tax-bills.create'), {
                                            taxpayer_id: transaction.taxpayer_id
                                        })}
                                        className="bg-green-600 hover:bg-green-700"
                                    >
                                        Create Tax Bill
                                    </Button>
                                )}

                                <Button variant="outline">
                                    Download Receipt
                                </Button>*/}

                                <Link
                                    href={route('operator.transactions.index')}
                                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    Back to Transactions
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Transaction Summary */}
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="flex items-center space-x-2">
                                        <FileText className="h-5 w-5" />
                                        <span>Transaction Summary</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Winning transaction details and tax information
                                    </CardDescription>
                                </div>
                                <Badge className={getStatusBadgeColor(transaction.status)}>
                                    {transaction.status}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Transaction Reference</label>
                                        <p className="text-lg font-semibold text-gray-900">{transaction.transaction_reference}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Transaction Date</label>
                                        <p className="text-sm text-gray-900">{new Date(transaction.transaction_date).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Game Type</label>
                                        <p className="text-sm text-gray-900">{transaction.game_type || 'Not specified'}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Bet Amount</label>
                                        <p className="text-lg font-semibold text-blue-600">{formatCurrency(transaction.bet_amount)}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Winning Amount</label>
                                        <p className="text-lg font-semibold text-green-600">{formatCurrency(transaction.winning_amount)}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Tax Amount (5%)</label>
                                        <p className="text-lg font-semibold text-purple-600">{formatCurrency(transaction.tax_amount)}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <div className="flex items-center space-x-2">
                                            <Badge className={getStatusBadgeColor(transaction.status)}>
                                                {transaction.status}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Created</label>
                                        <p className="text-sm text-gray-900">{new Date(transaction.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Updated</label>
                                        <p className="text-sm text-gray-900">{new Date(transaction.updated_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Punter/Taxpayer Information */}
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="flex items-center space-x-2">
                                        <User className="h-5 w-5" />
                                        <span>Punter Information</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Details of the punter who won this bet
                                    </CardDescription>
                                </div>
                                {validationResult && (
                                    <div className="flex items-center space-x-2">
                                        {getValidationIcon(validationResult.is_valid)}
                                        <Badge className={getValidationStatus(validationResult.is_valid).color}>
                                            {getValidationStatus(validationResult.is_valid).text}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                                        <p className="text-lg font-semibold text-gray-900">
                                            {transaction.punter_full_name || `${transaction.taxpayer?.first_name} ${transaction.taxpayer?.last_name}`}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Tax ID</label>
                                            <p className="text-sm text-gray-900 font-mono">
                                                {transaction.taxpayer?.tax_id || 'Not available'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Gender</label>
                                            <p className="text-sm text-gray-900 capitalize">
                                                {transaction.punter_gender || transaction.taxpayer?.gender || 'Not specified'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">BVN</label>
                                            <p className="text-sm text-gray-900 font-mono">
                                                {transaction.punter_bvn || transaction.taxpayer?.bvn || 'Not available'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">NIN</label>
                                            <p className="text-sm text-gray-900 font-mono">
                                                {transaction.punter_nin || transaction.taxpayer?.nin || 'Not available'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 flex items-center space-x-1">
                                            <Mail className="h-4 w-4" />
                                            <span>Email</span>
                                        </label>
                                        <p className="text-sm text-gray-900">
                                            {transaction.punter_email || transaction.taxpayer?.email || 'Not available'}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-500 flex items-center space-x-1">
                                            <Phone className="h-4 w-4" />
                                            <span>Phone</span>
                                        </label>
                                        <p className="text-sm text-gray-900">
                                            {transaction.punter_telephone || transaction.taxpayer?.telephone || 'Not available'}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-500 flex items-center space-x-1">
                                            <MapPin className="h-4 w-4" />
                                            <span>Address</span>
                                        </label>
                                        <p className="text-sm text-gray-900">
                                            {transaction.punter_contact_address || transaction.taxpayer?.contact_address || 'Not available'}
                                        </p>
                                    </div>

                                    {transaction.taxpayer?.occupation && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500 flex items-center space-x-1">
                                                <Briefcase className="h-4 w-4" />
                                                <span>Occupation</span>
                                            </label>
                                            <p className="text-sm text-gray-900">{transaction.taxpayer.occupation}</p>
                                        </div>
                                    )}

                                    {transaction.taxpayer?.is_public_servant && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500 flex items-center space-x-1">
                                                <Shield className="h-4 w-4" />
                                                <span>Public Servant</span>
                                            </label>
                                            <Badge className="bg-green-100 text-green-800">
                                                Yes
                                            </Badge>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Validation Section */}
                    {validationResult && (
                        <Card className={validationResult.is_valid ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    {getValidationIcon(validationResult.is_valid)}
                                    <span>Taxpayer Validation Result</span>
                                </CardTitle>
                                <CardDescription>
                                    External e-tax API validation status
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700">Validation Status:</span>
                                        <Badge className={getValidationStatus(validationResult.is_valid).color}>
                                            {getValidationStatus(validationResult.is_valid).text}
                                        </Badge>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-gray-700">Message:</label>
                                        <p className="text-sm text-gray-900 mt-1">{validationResult.message}</p>
                                    </div>

                                    {validationResult.validated_at && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-700">Validated At:</label>
                                            <p className="text-sm text-gray-900 mt-1">
                                                {new Date(validationResult.validated_at).toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Transaction History */}
                    {punterTransactions && punterTransactions.length > 0 && (
                        <>
                            {/* Summary Statistics */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <TrendingUp className="h-5 w-5" />
                                        <span>Punter Summary</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Overall betting statistics for this punter
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <div className="flex items-center space-x-2">
                                                <Hash className="h-5 w-5 text-blue-600" />
                                                <div>
                                                    <p className="text-sm font-medium text-blue-600">Total Transactions</p>
                                                    <p className="text-2xl font-bold text-blue-900">{punterSummary.total_transactions}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-green-50 p-4 rounded-lg">
                                            <div className="flex items-center space-x-2">
                                                <NairaIcon className="h-5 w-5 text-green-600" />
                                                <div>
                                                    <p className="text-sm font-medium text-green-600">Total Bet Amount</p>
                                                    <p className="text-2xl font-bold text-green-900">{formatCurrency(punterSummary.total_bet_amount)}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-purple-50 p-4 rounded-lg">
                                            <div className="flex items-center space-x-2">
                                                <TrendingUp className="h-5 w-5 text-purple-600" />
                                                <div>
                                                    <p className="text-sm font-medium text-purple-600">Total Winnings</p>
                                                    <p className="text-2xl font-bold text-purple-900">{formatCurrency(punterSummary.total_winning_amount)}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-red-50 p-4 rounded-lg">
                                            <div className="flex items-center space-x-2">
                                                <CreditCard className="h-5 w-5 text-red-600" />
                                                <div>
                                                    <p className="text-sm font-medium text-red-600">Total Tax</p>
                                                    <p className="text-2xl font-bold text-red-900">{formatCurrency(punterSummary.total_tax_amount)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Transaction History Table */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <History className="h-5 w-5" />
                                        <span>Transaction History</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Complete betting history for this punter ({punterTransactions.length} transactions)
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Transaction Ref
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Date
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Game Type
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Bet Amount
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Winning Amount
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Tax Amount
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {currentTransactions.map((historyTransaction) => (
                                                    <tr 
                                                        key={historyTransaction.id}
                                                        className={historyTransaction.id === transaction.id ? 'bg-blue-50' : 'hover:bg-gray-50'}
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                {historyTransaction.id === transaction.id && (
                                                                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                                                )}
                                                                <Link
                                                                    href={route('operator.transactions.show', historyTransaction.id)}
                                                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                                                >
                                                                    {historyTransaction.transaction_reference}
                                                                </Link>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {new Date(historyTransaction.transaction_date).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {historyTransaction.game_type || 'Not specified'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                                                            {formatCurrency(historyTransaction.bet_amount)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 text-right font-medium">
                                                            {formatCurrency(historyTransaction.winning_amount)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-600 text-right font-medium">
                                                            {formatCurrency(historyTransaction.tax_amount)}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <Badge className={getStatusBadgeColor(historyTransaction.status)}>
                                                                {historyTransaction.status}
                                                            </Badge>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Pagination Controls */}
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-t border-gray-200">
                                            <div className="flex items-center text-sm text-gray-700">
                                                <span>
                                                    Showing {startIndex + 1} to {Math.min(endIndex, punterTransactions.length)} of {punterTransactions.length} transactions
                                                </span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => goToPage(currentPage - 1)}
                                                    disabled={currentPage === 1}
                                                    className="flex items-center space-x-1"
                                                >
                                                    <ChevronLeft className="h-4 w-4" />
                                                    <span>Previous</span>
                                                </Button>
                                                
                                                <div className="flex items-center space-x-1">
                                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                        let pageNum;
                                                        if (totalPages <= 5) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage <= 3) {
                                                            pageNum = i + 1;
                                                        } else if (currentPage >= totalPages - 2) {
                                                            pageNum = totalPages - 4 + i;
                                                        } else {
                                                            pageNum = currentPage - 2 + i;
                                                        }
                                                        
                                                        return (
                                                            <Button
                                                                key={pageNum}
                                                                variant={currentPage === pageNum ? "default" : "outline"}
                                                                size="sm"
                                                                onClick={() => goToPage(pageNum)}
                                                                className="w-8 h-8 p-0"
                                                            >
                                                                {pageNum}
                                                            </Button>
                                                        );
                                                    })}
                                                </div>

                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => goToPage(currentPage + 1)}
                                                    disabled={currentPage === totalPages}
                                                    className="flex items-center space-x-1"
                                                >
                                                    <span>Next</span>
                                                    <ChevronRight className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </>
                    )}

                    {/* Warning for Missing Information */}
                    {(!transaction.punter_full_name && !transaction.taxpayer) && (
                        <Card className="border-yellow-200 bg-yellow-50">
                            <CardContent className="pt-6">
                                <div className="flex items-start space-x-3">
                                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                                    <div className="text-sm text-yellow-800">
                                        <p className="font-medium mb-1">Incomplete Information</p>
                                        <p>Some punter information is missing. This may affect tax processing and compliance reporting.</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
