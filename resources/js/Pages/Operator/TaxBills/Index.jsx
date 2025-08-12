import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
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
    CreditCard
} from 'lucide-react';

export default function TaxBillsIndex({ 
    auth, 
    taxBills, 
    filters, 
    operator, 
    stats 
}) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');
    const [showWithholdingModal, setShowWithholdingModal] = useState(false);
    const [withholding, setWithholding] = useState({
        date_from: '',
        date_to: '',
        include_billed: false
    });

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
            const response = await fetch(route('operator.tax-bills.file-withholding-tax'), {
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
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            My Tax Bills
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Manage tax bills and withholding tax for {operator.name}
                        </p>
                    </div>
                    <div className="flex space-x-2">
                        <Dialog open={showWithholdingModal} onOpenChange={setShowWithholdingModal}>
                            <DialogTrigger asChild>
                                <Button className="bg-orange-600 hover:bg-orange-700 flex items-center space-x-2">
                                    <FileText className="h-4 w-4" />
                                    <span>File Withholding Tax</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>File Withholding Tax</DialogTitle>
                                    <DialogDescription>
                                        Create tax bills for winners within a specific timeframe
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                                        <Input
                                            type="date"
                                            value={withholding.date_from}
                                            onChange={(e) => setWithholding({...withholding, date_from: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                                        <Input
                                            type="date"
                                            value={withholding.date_to}
                                            onChange={(e) => setWithholding({...withholding, date_to: e.target.value})}
                                        />
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            id="include_billed"
                                            checked={withholding.include_billed}
                                            onChange={(e) => setWithholding({...withholding, include_billed: e.target.checked})}
                                            className="rounded"
                                        />
                                        <label htmlFor="include_billed" className="text-sm text-gray-700">
                                            Include already billed transactions
                                        </label>
                                    </div>
                                    <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => setShowWithholdingModal(false)}>
                                            Cancel
                                        </Button>
                                        <Button onClick={handleWithholdingTax} className="bg-orange-600 hover:bg-orange-700">
                                            File Withholding Tax
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>

                        <Link 
                            href={route('operator.tax-bills.create')}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center space-x-2"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create Bill</span>
                        </Link>

                        <Button variant="outline" className="flex items-center space-x-2">
                            <Download className="h-4 w-4" />
                            <span>Export</span>
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title="My Tax Bills" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Bills</CardTitle>
                                <FileText className="h-4 w-4 text-blue-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-600">{formatNumber(stats.total_bills)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Tax bills created
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.total_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    All tax bills
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-yellow-600">{formatCurrency(stats.pending_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Awaiting payment
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
                                <CreditCard className="h-4 w-4 text-purple-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-purple-600">{formatCurrency(stats.paid_amount)}</div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Successfully paid
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Filter className="h-5 w-5" />
                                <span>Filters</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div className="md:col-span-2">
                                    <Input
                                        placeholder="Search by taxpayer name, tax ID..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full"
                                    />
                                </div>
                                
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">All Status</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="partially_paid">Partially Paid</SelectItem>
                                        <SelectItem value="overdue">Overdue</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="flex space-x-2">
                                    <Button onClick={handleSearch} className="bg-green-600 hover:bg-green-700">
                                        Search
                                    </Button>
                                    <Button onClick={handleReset} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date From</label>
                                    <Input
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date To</label>
                                    <Input
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) => setDateTo(e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tax Bills Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Tax Bills</CardTitle>
                            <CardDescription>
                                Showing {taxBills.data.length} of {taxBills.total} tax bills
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="min-w-full table-auto">
                                    <thead>
                                        <tr className="bg-gray-50">
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Bill #
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Taxpayer
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Amount
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Due Date
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Created
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {taxBills.data.length > 0 ? taxBills.data.map((bill) => (
                                            <tr key={bill.id} className="hover:bg-gray-50">
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {bill.bill_number}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    {bill.taxpayer ? (
                                                        <>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {bill.taxpayer.first_name} {bill.taxpayer.last_name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {bill.taxpayer.tax_id}
                                                            </div>
                                                            <div className="text-xs text-gray-400">
                                                                {bill.taxpayer.email}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="text-sm font-medium text-blue-600">
                                                                {bill.taxpayer_count || 'Multiple'} Taxpayers
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                Consolidated Bill
                                                            </div>
                                                        </>
                                                    )}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-green-600">
                                                        {formatCurrency(bill.amount)}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(bill.due_date).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <Badge className={getStatusBadgeColor(bill.status)}>
                                                        {bill.status.replace('_', ' ')}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {new Date(bill.created_at).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                                                    <Link
                                                        href={route('operator.tax-bills.show', bill.id)}
                                                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
                                                    >
                                                        <Eye className="h-3 w-3 mr-1" />
                                                        View
                                                    </Link>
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
                            {taxBills.links && (
                                <div className="mt-6 flex justify-between items-center">
                                    <p className="text-sm text-gray-700">
                                        Showing {taxBills.from} to {taxBills.to} of {taxBills.total} results
                                    </p>
                                    <div className="flex space-x-1">
                                        {taxBills.links.map((link, index) => (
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
