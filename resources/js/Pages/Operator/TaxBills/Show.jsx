import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { 
    ArrowLeft,
    User,
    FileText,
    Calendar,
    Download,
    Send,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    AlertTriangle,
    Receipt,
    CreditCard
} from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';

export default function TaxBillShow({ 
    auth, 
    taxBill, 
    operator,
    transactions 
}) {
    const [isProcessing, setIsProcessing] = useState(false);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const getStatusBadgeColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'overdue': return 'bg-red-100 text-red-800';
            case 'cancelled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-blue-100 text-blue-800';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'paid': return <CheckCircle className="h-4 w-4" />;
            case 'pending': return <Clock className="h-4 w-4" />;
            case 'overdue': return <XCircle className="h-4 w-4" />;
            default: return <FileText className="h-4 w-4" />;
        }
    };

    const isOverdue = () => {
        return new Date(taxBill.due_date) < new Date() && taxBill.status !== 'paid';
    };

    const downloadBill = async () => {
        setIsProcessing(true);
        try {
            const response = await fetch(route('operator.tax-bills.download', taxBill.id), {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `tax-bill-${taxBill.bill_number}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to download bill. Please try again.');
            }
        } catch (error) {
            alert('Failed to download bill. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const sendBill = async () => {
        setIsProcessing(true);
        try {
            const response = await fetch(route('operator.tax-bills.send', taxBill.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
            });

            const result = await response.json();
            
            if (result.success) {
                alert('Tax bill sent successfully!');
                router.reload();
            } else {
                alert(`Failed to send bill: ${result.message}`);
            }
        } catch (error) {
            alert('Failed to send bill. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center space-x-4">
                    <Link 
                        href={route('operator.tax-bills.index')} 
                        className="text-gray-600 hover:text-gray-800"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Tax Bill Details
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            {taxBill.bill_number}
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Tax Bill ${taxBill.bill_number}`} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Status Alert */}
                    {isOverdue() && (
                        <Card className="border-red-200 bg-red-50">
                            <CardContent className="pt-6">
                                <div className="flex items-start space-x-3">
                                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div className="text-sm text-red-800">
                                        <p className="font-medium mb-1">Overdue Tax Bill</p>
                                        <p>This tax bill is overdue and may incur penalties. Please ensure payment is made as soon as possible.</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Bill Summary */}
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="flex items-center space-x-2">
                                        <Receipt className="h-5 w-5" />
                                        <span>Tax Bill Summary</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Consumption tax bill for punter winnings
                                    </CardDescription>
                                </div>
                                <Badge className={getStatusBadgeColor(taxBill.status)}>
                                    <div className="flex items-center space-x-1">
                                        {getStatusIcon(taxBill.status)}
                                        <span>{taxBill.status}</span>
                                    </div>
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Bill Number</label>
                                        <p className="text-lg font-semibold text-gray-900 font-mono">{taxBill.bill_number}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Issue Date</label>
                                        <p className="text-sm text-gray-900">{new Date(taxBill.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Due Date</label>
                                        <p className={`text-sm font-medium ${isOverdue() ? 'text-red-600' : 'text-gray-900'}`}>
                                            {new Date(taxBill.due_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Tax Amount</label>
                                        <p className="text-2xl font-bold text-green-600">{formatCurrency(taxBill.tax_amount)}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Period</label>
                                        <p className="text-sm text-gray-900">
                                            {taxBill.period_start && taxBill.period_end 
                                                ? `${new Date(taxBill.period_start).toLocaleDateString()} - ${new Date(taxBill.period_end).toLocaleDateString()}`
                                                : 'N/A'
                                            }
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Transactions Count</label>
                                        <p className="text-lg font-semibold text-blue-600">{transactions?.length || 0}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <Badge className={getStatusBadgeColor(taxBill.status)}>
                                            <div className="flex items-center space-x-1">
                                                {getStatusIcon(taxBill.status)}
                                                <span>{taxBill.status}</span>
                                            </div>
                                        </Badge>
                                    </div>
                                    {taxBill.paid_at && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Paid Date</label>
                                            <p className="text-sm text-green-600 font-medium">
                                                {new Date(taxBill.paid_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    )}
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Updated</label>
                                        <p className="text-sm text-gray-900">{new Date(taxBill.updated_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>

                            {taxBill.notes && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <label className="text-sm font-medium text-gray-500">Notes</label>
                                    <p className="text-sm text-gray-900 mt-2">{taxBill.notes}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Taxpayer Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <User className="h-5 w-5" />
                                <span>Taxpayer Information</span>
                            </CardTitle>
                            <CardDescription>
                                {taxBill.taxpayer ? 'Details of the taxpayer for this bill' : 'Consolidated Tax Bill'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {taxBill.taxpayer ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Full Name</label>
                                            <p className="text-lg font-semibold text-gray-900">
                                                {`${taxBill.taxpayer.first_name} ${taxBill.taxpayer.last_name}`}
                                            </p>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Tax ID</label>
                                                <p className="text-sm text-gray-900 font-mono">{taxBill.taxpayer.tax_id}</p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Gender</label>
                                                <p className="text-sm text-gray-900 capitalize">{taxBill.taxpayer.gender}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">BVN</label>
                                                <p className="text-sm text-gray-900 font-mono">{taxBill.taxpayer.bvn || 'Not available'}</p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">NIN</label>
                                                <p className="text-sm text-gray-900 font-mono">{taxBill.taxpayer.nin || 'Not available'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Email</label>
                                            <p className="text-sm text-gray-900">{taxBill.taxpayer.email}</p>
                                        </div>
                                        
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Phone</label>
                                            <p className="text-sm text-gray-900">{taxBill.taxpayer.telephone}</p>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Local Government</label>
                                            <p className="text-sm text-gray-900">{taxBill.taxpayer.local_government || 'Not specified'}</p>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Preferred Tax Office</label>
                                            <p className="text-sm text-gray-900">{taxBill.taxpayer.preferred_tax_office || 'Not specified'}</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <AlertTriangle className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm text-blue-700 font-medium">
                                                    This is a consolidated tax bill covering multiple taxpayers.
                                                </p>
                                                <p className="text-sm text-blue-600 mt-1">
                                                    Individual taxpayer information is available in the transaction details below.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Total Taxpayers</label>
                                            <p className="text-lg font-semibold text-blue-600">{transactions?.length > 0 ? [...new Set(transactions.map(t => t.taxpayer_id))].filter(Boolean).length : 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Total Transactions</label>
                                            <p className="text-lg font-semibold text-blue-600">{transactions?.length || 0}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Included Transactions */}
                    {transactions && transactions.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <CreditCard className="h-5 w-5" />
                                    <span>Included Transactions</span>
                                </CardTitle>
                                <CardDescription>
                                    Winning transactions included in this tax bill
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Reference
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Winning Amount
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tax Amount
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {transactions.map((transaction) => (
                                                <tr key={transaction.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                        {transaction.transaction_reference}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {new Date(transaction.transaction_date).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                                                        {formatCurrency(transaction.winning_amount)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-purple-600">
                                                        {formatCurrency(transaction.tax_amount)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        <Link
                                                            href={route('operator.transactions.show', transaction.id)}
                                                            className="text-green-600 hover:text-green-900 flex items-center space-x-1"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                            <span>View</span>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-gray-700">
                                            Total Transactions: {transactions.length}
                                        </span>
                                        <div className="text-right">
                                            <div className="text-sm text-gray-500">Total Tax Amount:</div>
                                            <div className="text-lg font-bold text-green-600">
                                                {formatCurrency(transactions.reduce((sum, t) => sum + parseFloat(t.tax_amount || 0), 0))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                            <CardDescription>
                                Available actions for this tax bill
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-3">
                                <Button 
                                    onClick={downloadBill}
                                    disabled={isProcessing}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    {isProcessing ? 'Downloading...' : 'Download PDF'}
                                </Button>
                                
                                {taxBill.status === 'pending' && (
                                    <Button 
                                        onClick={sendBill}
                                        disabled={isProcessing}
                                        className="bg-green-600 hover:bg-green-700"
                                    >
                                        <Send className="h-4 w-4 mr-2" />
                                        {isProcessing ? 'Sending...' : 'Send to Taxpayer'}
                                    </Button>
                                )}

                                <Button variant="outline">
                                    <FileText className="h-4 w-4 mr-2" />
                                    Print Bill
                                </Button>

                                <Link
                                    href={route('operator.tax-bills.index')}
                                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    Back to Tax Bills
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
