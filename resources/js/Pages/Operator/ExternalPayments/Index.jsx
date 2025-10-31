import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Filter, Banknote, CheckCircle, Clock, XCircle, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';

export default function Index({ externalPayments, stats, filters, operator }) {
    const [billReference, setBillReference] = useState('');
    const [gateway, setGateway] = useState('techpay');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');

    const handleProceedToPayment = async (e) => {
        e.preventDefault();
        
        // Validate inputs
        if (!billReference.trim()) {
            setError('Please enter a bill reference');
            return;
        }
        
        if (gateway === 'all' || !gateway) {
            setError('Please select a payment gateway');
            return;
        }
        
        setError('');
        setIsProcessing(true);

        try {
            // Create external payment record
            const response = await axios.post(route('operator.external-payments.store'), {
                bill_reference: billReference,
                payment_gateway: gateway,
            });

            if (response.data.success) {
                // Open payment gateway in new tab
                window.open(response.data.gateway_url, '_blank');
                
                // Clear form
                setBillReference('');
                setGateway('techpay');
                
                // Show success message
                alert('Payment gateway opened in new tab. Payment record created successfully.');
                
                // Refresh the page to show new payment
                router.reload({ only: ['externalPayments', 'stats'] });
            }
        } catch (error) {
            console.error('Error:', error);
            
            if (error.response?.data?.errors) {
                const errorMessages = Object.values(error.response.data.errors).flat();
                setError(errorMessages.join(', '));
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError('An error occurred. Please try again.');
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-yellow-100 text-yellow-800',
            processing: 'bg-blue-100 text-blue-800',
            completed: 'bg-green-100 text-green-800',
            failed: 'bg-red-100 text-red-800',
        };
        return badges[status] || badges.pending;
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed':
                return <CheckCircle className="h-4 w-4" />;
            case 'processing':
                return <Clock className="h-4 w-4" />;
            case 'failed':
                return <XCircle className="h-4 w-4" />;
            default:
                return <Clock className="h-4 w-4" />;
        }
    };

    const getGatewayBadge = (gateway) => {
        const badges = {
            techpay: 'bg-purple-100 text-purple-800',
            etranzact: 'bg-indigo-100 text-indigo-800',
            upperlink: 'bg-blue-100 text-blue-800'
        };
        return badges[gateway] || 'bg-gray-100 text-gray-800';
    };

    const handleDelete = (payment) => {
        if (confirm(`Are you sure you want to delete payment with bill reference "${payment.bill_reference}"? This action cannot be undone.`)) {
            router.delete(route('operator.external-payments.destroy', payment.id), {
                preserveScroll: true,
                onSuccess: () => {
                    alert('Payment deleted successfully.');
                },
                onError: () => {
                    alert('Failed to delete payment. Please try again.');
                }
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="External Payments" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">External Payments</h1>
                                <p className="mt-1 text-sm text-gray-600">
                                    Process payments with externally generated bill references
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <Banknote className="h-6 w-6 text-gray-400" />
                                    </div>
                                    <div className="ml-5 w-0 flex-1">
                                        <dl>
                                            <dt className="text-sm font-medium text-gray-500 truncate">Total Payments</dt>
                                            <dd className="text-lg font-semibold text-gray-900">{stats.total_payments}</dd>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <Clock className="h-6 w-6 text-yellow-400" />
                                    </div>
                                    <div className="ml-5 w-0 flex-1">
                                        <dl>
                                            <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                                            <dd className="text-lg font-semibold text-gray-900">{stats.pending_payments}</dd>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <CheckCircle className="h-6 w-6 text-green-400" />
                                    </div>
                                    <div className="ml-5 w-0 flex-1">
                                        <dl>
                                            <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                                            <dd className="text-lg font-semibold text-gray-900">{stats.completed_payments}</dd>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow rounded-lg">
                            <div className="p-5">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <Banknote className="h-6 w-6 text-blue-400" />
                                    </div>
                                    <div className="ml-5 w-0 flex-1">
                                        <dl>
                                            <dt className="text-sm font-medium text-gray-500 truncate">Total Amount</dt>
                                            <dd className="text-lg font-semibold text-gray-900">₦{stats.total_amount.toLocaleString()}</dd>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Form */}
                    <div className="bg-white shadow rounded-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Make External Payment</h3>
                        
                        {error && (
                            <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <XCircle className="h-5 w-5 text-red-400" />
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm text-red-700">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <form onSubmit={handleProceedToPayment} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Enter Bill Reference <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={billReference}
                                        onChange={(e) => setBillReference(e.target.value)}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter bill reference..."
                                        required
                                        disabled={isProcessing}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Payment Gateway <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={gateway}
                                        onChange={(e) => setGateway(e.target.value)}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        required
                                        disabled={isProcessing}
                                    >
                                        <option value="techpay">TechPay</option>
                                        <option value="etranzact">ETranzact</option>
                                        <option value="upperlink">Upperlink</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <button
                                        type="submit"
                                        disabled={isProcessing}
                                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-md hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Filter className="h-4 w-4 mr-2" />
                                                Proceed to Payment
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Payments Table */}
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Bill Reference
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Gateway
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Initiated By
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {externalPayments.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center">
                                            <div className="text-gray-400">
                                                <Banknote className="mx-auto h-12 w-12 mb-2" />
                                                <p className="text-lg font-medium">No external payments found</p>
                                                <p className="text-sm mt-1">Create your first external payment to get started</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    externalPayments.data.map((payment) => (
                                        <tr key={payment.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {payment.bill_reference}
                                                </div>
                                                {payment.description && (
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {payment.description}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getGatewayBadge(payment.payment_gateway)}`}>
                                                    {payment.payment_gateway === 'techpay' ? 'TechPay' : payment.payment_gateway === 'etranzact' ? 'ETranzact' : 'Upperlink'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {payment.amount ? `₦${parseFloat(payment.amount).toLocaleString()}` : 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {payment.user?.name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(payment.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex flex-col space-y-2">
                                                    <Link
                                                        href={route('operator.external-payments.show', payment.id)}
                                                        className="text-blue-600 hover:text-blue-900"
                                                    >
                                                        View Details
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(payment)}
                                                        className="text-red-600 hover:text-red-900 text-left flex items-center"
                                                    >
                                                        <Trash2 className="h-3 w-3 mr-1" />
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        {externalPayments.data.length > 0 && (
                            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-700">
                                        Showing <span className="font-medium">{externalPayments.from}</span> to{' '}
                                        <span className="font-medium">{externalPayments.to}</span> of{' '}
                                        <span className="font-medium">{externalPayments.total}</span> results
                                    </div>
                                    <div className="flex space-x-2">
                                        {externalPayments.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-1 rounded ${
                                                    link.active
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                                preserveState
                                                preserveScroll
                                            />
                                        ))}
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
