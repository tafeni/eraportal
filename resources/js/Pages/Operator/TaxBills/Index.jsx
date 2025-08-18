import React, { useState, useEffect } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { 
    Search, 
    Filter, 
    Eye, 
    Download, 
    Plus,
    FileText,
    Calendar,
    TrendingUp,
    AlertCircle,
    CreditCard,
    Check,
    X
} from 'lucide-react';

export default function TaxBillsIndex({ 
    taxBills, 
    filters, 
    operator, 
    stats,
    error 
}) {
    // Get auth data from usePage
    const { auth } = usePage().props;
    
    console.log('TaxBills Index Props:', { auth, taxBills, filters, operator, stats, error });

    // Use default values for all props to prevent undefined errors
    const safeTaxBills = taxBills || { data: [], links: [], from: 0, to: 0, total: 0 };
    const safeFilters = filters || {};
    const safeOperator = operator || {};
    const safeStats = stats || {
        total_amount: 0,
        pending_amount: 0,
        paid_amount: 0,
        total_bills: 0,
        pending_bills: 0,
        paid_bills: 0
    };

    const [searchTerm, setSearchTerm] = useState(safeFilters.search || '');
    const [statusFilter, setStatusFilter] = useState(safeFilters.status || '');
    const [dateFrom, setDateFrom] = useState(safeFilters.date_from || '');
    const [dateTo, setDateTo] = useState(safeFilters.date_to || '');
    const [showWithholdingModal, setShowWithholdingModal] = useState(false);
    const [withholding, setWithholding] = useState({
        date_from: '',
        date_to: '',
        include_billed: false
    });
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedBillForPayment, setSelectedBillForPayment] = useState(null);

    useEffect(() => {
        console.log('TaxBills component mounted');
        return () => {
            console.log('TaxBills component unmounted');
        };
    }, []);

    const handleSearch = () => {
        router.get(route('operator.tax-bills.index'), {
            search: searchTerm,
            status: statusFilter,
            date_from: dateFrom,
            date_to: dateTo,
        }, { preserveState: true });
    };

    const handleReset = () => {
        setSearchTerm('');
        setStatusFilter('');
        setDateFrom('');
        setDateTo('');
        router.get(route('operator.tax-bills.index'));
    };

    const handleWithholdingTax = async () => {
        try {
            const response = await fetch(route('operator.tax-bills.file-withholding'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                },
                body: JSON.stringify(withholding)
            });

            const result = await response.json();
            
            if (result.success) {
                alert(`Success! ${result.bills_created} tax bills created for withholding tax filing.`);
                setShowWithholdingModal(false);
                router.reload();
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (error) {
            alert('Failed to file withholding tax. Please try again.');
        }
    };

    const handleDownload = (billId) => {
        try {
            console.log('Starting PDF download for tax bill ID:', billId);
            
            // Create a form element
            const form = document.createElement('form');
            form.method = 'GET';
            form.action = `/operator/tax-bills/${billId}/download`;
            
            // Add CSRF token
            const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = '_token';
            csrfInput.value = csrfToken;
            form.appendChild(csrfInput);
            
            // Submit the form for direct download (no new tab)
            document.body.appendChild(form);
            form.submit();
            document.body.removeChild(form);
            
            console.log('PDF download form submitted');
            
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download bill. Please try again.');
        }
    };

    const handlePayNow = (bill) => {
        setSelectedBillForPayment(bill);
        setShowPaymentModal(true);
    };

    const closePaymentModal = () => {
        setShowPaymentModal(false);
        setSelectedBillForPayment(null);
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

    const getStatusBadgeColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'overdue': return 'bg-red-100 text-red-800';
            case 'partially_paid': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Tax Bills" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900">
                                My Tax Bills
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Manage tax bills and withholding tax for {safeOperator.CoyRemitterName}
                            </p>
                        </div>
                        <div className="flex space-x-2">
                            <Link
                                href={route('operator.tax-bills.create')}
                                className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create Tax Bill
                            </Link>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Total Bills</CardTitle>
                                <FileText className="h-4 w-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-600">{formatNumber(safeStats.total_bills)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Tax bills created
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">{formatCurrency(safeStats.total_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    All tax bills
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-yellow-600">{formatCurrency(safeStats.pending_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Awaiting payment
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
                                <CreditCard className="h-4 w-4 text-purple-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-purple-600">{formatCurrency(safeStats.paid_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Successfully paid
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Search & Filter */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Search & Filter</CardTitle>
                            <CardDescription>Find tax bills by reference, status, or date</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div className="col-span-2">
                                    <Input
                                        placeholder="Search by reference or taxpayer..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All Status</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="paid">Paid</SelectItem>
                                            <SelectItem value="overdue">Overdue</SelectItem>
                                            <SelectItem value="partially_paid">Partially Paid</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Input
                                        type="date"
                                        placeholder="From Date"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <Input
                                        type="date"
                                        placeholder="To Date"
                                        value={dateTo}
                                        onChange={(e) => setDateTo(e.target.value)}
                                        className="w-full"
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-5 flex justify-end space-x-2">
                                    <Button variant="outline" onClick={handleReset}>
                                        Reset
                                    </Button>
                                    <Button onClick={handleSearch}>
                                        <Search className="h-4 w-4 mr-2" />
                                        Search
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tax Bills Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Tax Bills</CardTitle>
                            <CardDescription>
                                Showing {safeTaxBills.data?.length || 0} of {safeTaxBills.total || 0} tax bills
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Reference
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Taxpayer
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Period
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Amount
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Due Date
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {safeTaxBills.data && safeTaxBills.data.length > 0 ? safeTaxBills.data.map((bill) => (
                                            <tr key={bill.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {bill.bill_reference}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {bill.taxpayer ? (
                                                            <>
                                                                {bill.taxpayer.first_name} {bill.taxpayer.last_name}
                                                                <div className="text-xs text-gray-500">
                                                                    {bill.taxpayer.tax_id}
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span className="font-medium text-blue-600">
                                                                    {bill.taxpayer_count || 0} Taxpayers
                                                                </span>
                                                                <div className="text-xs text-gray-500">
                                                                    Consolidated Bill
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(bill.period_start).toLocaleDateString()} - {new Date(bill.period_end).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {formatCurrency(bill.total_amount)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <Badge className={getStatusBadgeColor(bill.status)}>
                                                        {bill.status.replace('_', ' ')}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(bill.due_date).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex space-x-2">
                                                        <Link
                                                            href={`/operator/tax-bills/${bill.id}`}
                                                            className="text-blue-600 hover:text-blue-900"
                                                            onClick={() => console.log('Clicked view link for tax bill ID:', bill.id)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                        <a
                                                            href="#"
                                                            className="text-green-600 hover:text-green-900"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleDownload(bill.id);
                                                            }}
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </a>
                                                        {bill.status === 'paid' ? (
                                                            <Button
                                                                disabled
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-gray-400 cursor-not-allowed border-gray-300"
                                                            >
                                                                <Check className="h-3 w-3 mr-1" />
                                                                Paid
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                onClick={() => handlePayNow(bill)}
                                                                size="sm"
                                                                className="bg-purple-600 hover:bg-purple-700 text-white"
                                                            >
                                                                <span className="text-sm font-bold mr-1">₦</span>
                                                                Pay Now
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                                                    No tax bills found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {safeTaxBills.links && safeTaxBills.links.length > 3 && (
                                <div className="mt-6 flex justify-between items-center">
                                    <p className="text-sm text-gray-700">
                                        Showing {safeTaxBills.from || 0} to {safeTaxBills.to || 0} of {safeTaxBills.total || 0} results
                                    </p>
                                    <div className="flex space-x-1">
                                        {safeTaxBills.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 text-sm rounded-md ${
                                                    link.active 
                                                        ? 'bg-green-600 text-white' 
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Payment Gateway Modal */}
                    {showPaymentModal && selectedBillForPayment && (
                        <Dialog open={showPaymentModal} onOpenChange={closePaymentModal}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle className="flex items-center space-x-2">
                                        <span className="text-lg font-bold text-purple-600">₦</span>
                                        <span>Payment Gateway</span>
                                    </DialogTitle>
                                </DialogHeader>
                                <div className="py-6">
                                    <div className="text-center space-y-4">
                                        {/* Fancy styled text */}
                                        <div className="py-8">
                                            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent">
                                                Payment Gateway Integration
                                            </h2>
                                            <div className="mt-2 flex justify-center">
                                                <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                                            </div>
                                        </div>
                                        
                                        {/* Bill details */}
                                        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Bill Reference:</span>
                                                <span className="font-medium">{selectedBillForPayment.bill_reference}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Amount:</span>
                                                <span className="font-bold text-purple-600">{formatCurrency(selectedBillForPayment.total_amount)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-600">Status:</span>
                                                <span className="font-medium capitalize">{selectedBillForPayment.status}</span>
                                            </div>
                                        </div>
                                        
                                        <p className="text-sm text-gray-500 italic">
                                            Payment gateway integration will be implemented here
                                        </p>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={closePaymentModal}>
                                        <X className="h-4 w-4 mr-2" />
                                        Close
                                    </Button>
                                    <Button 
                                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                        disabled
                                    >
                                        <span className="text-sm font-bold mr-2">₦</span>
                                        Coming Soon
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
