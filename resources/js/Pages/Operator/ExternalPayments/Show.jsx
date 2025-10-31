import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ArrowLeft, CheckCircle, Clock, XCircle, CreditCard, User, Calendar, FileText, ExternalLink } from 'lucide-react';

export default function Show({ externalPayment, operator }) {
    const getStatusBadge = (status) => {
        const badges = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
            processing: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Clock },
            completed: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
            failed: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
        };
        return badges[status] || badges.pending;
    };

    const statusInfo = getStatusBadge(externalPayment.status);
    const StatusIcon = statusInfo.icon;

    const handleUpdateStatus = (newStatus) => {
        if (confirm(`Are you sure you want to mark this payment as ${newStatus}?`)) {
            router.post(route('operator.external-payments.update-status', externalPayment.id), {
                status: newStatus,
            }, {
                preserveScroll: true,
            });
        }
    };

    const reopenGateway = () => {
        let gatewayUrl = '#';
        if (externalPayment.payment_gateway === 'techpay') {
            gatewayUrl = `https://test.techpay.ng/#/etax/make_payment/Webguid/${externalPayment.bill_reference}`;
        } else if (externalPayment.payment_gateway === 'etranzact') {
            gatewayUrl = `https://app.credodemo.com/etranzact-lirs?ref=${externalPayment.bill_reference}&type=webguid`;
        } else if (externalPayment.payment_gateway === 'upperlink') {
            gatewayUrl = `https://ebs.upperlinkng.com/make-payment?ref=${externalPayment.bill_reference}`;
        }
        
        window.open(gatewayUrl, '_blank');
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Payment: ${externalPayment.bill_reference}`} />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link
                            href={route('operator.external-payments.index')}
                            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to External Payments
                        </Link>
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Payment Details</h1>
                                <p className="mt-1 text-sm text-gray-600">
                                    Reference: {externalPayment.bill_reference}
                                </p>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span className={`px-4 py-2 inline-flex items-center text-sm font-semibold rounded-full ${statusInfo.bg} ${statusInfo.text}`}>
                                    <StatusIcon className="h-4 w-4 mr-2" />
                                    {externalPayment.status.charAt(0).toUpperCase() + externalPayment.status.slice(1)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Payment Information */}
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-medium text-gray-900">Payment Information</h2>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Bill Reference
                                            </label>
                                            <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded">
                                                {externalPayment.bill_reference}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Payment Gateway
                                            </label>
                                            <p className="text-sm text-gray-900 font-medium">
                                                {externalPayment.payment_gateway === 'techpay' ? 'TechPay' : 'ETranzact'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Amount
                                            </label>
                                            <p className="text-sm text-gray-900 font-medium">
                                                {externalPayment.amount ? `₦${parseFloat(externalPayment.amount).toLocaleString()}` : 'Not specified'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Status
                                            </label>
                                            <span className={`px-3 py-1 inline-flex items-center text-xs font-semibold rounded-full ${statusInfo.bg} ${statusInfo.text}`}>
                                                <StatusIcon className="h-3 w-3 mr-1" />
                                                {externalPayment.status.charAt(0).toUpperCase() + externalPayment.status.slice(1)}
                                            </span>
                                        </div>
                                    </div>

                                    {externalPayment.description && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Description
                                            </label>
                                            <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
                                                {externalPayment.description}
                                            </p>
                                        </div>
                                    )}

                                    {externalPayment.gateway_response && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Gateway Response
                                            </label>
                                            <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded font-mono">
                                                {externalPayment.gateway_response}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Timeline */}
                            <div className="bg-white shadow rounded-lg">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-medium text-gray-900">Payment Timeline</h2>
                                </div>
                                <div className="p-6">
                                    <div className="flow-root">
                                        <ul className="-mb-8">
                                            <li>
                                                <div className="relative pb-8">
                                                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                                                    <div className="relative flex space-x-3">
                                                        <div>
                                                            <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                                                                <FileText className="h-4 w-4 text-white" />
                                                            </span>
                                                        </div>
                                                        <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                                            <div>
                                                                <p className="text-sm text-gray-900 font-medium">Payment Created</p>
                                                                <p className="text-xs text-gray-500 mt-0.5">Payment record created in the system</p>
                                                            </div>
                                                            <div className="whitespace-nowrap text-right text-sm text-gray-500">
                                                                <time dateTime={externalPayment.created_at}>
                                                                    {new Date(externalPayment.created_at).toLocaleString()}
                                                                </time>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>

                                            {externalPayment.payment_initiated_at && (
                                                <li>
                                                    <div className="relative pb-8">
                                                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                                                        <div className="relative flex space-x-3">
                                                            <div>
                                                                <span className="h-8 w-8 rounded-full bg-yellow-500 flex items-center justify-center ring-8 ring-white">
                                                                    <Clock className="h-4 w-4 text-white" />
                                                                </span>
                                                            </div>
                                                            <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                                                <div>
                                                                    <p className="text-sm text-gray-900 font-medium">Payment Initiated</p>
                                                                    <p className="text-xs text-gray-500 mt-0.5">Redirected to payment gateway</p>
                                                                </div>
                                                                <div className="whitespace-nowrap text-right text-sm text-gray-500">
                                                                    <time dateTime={externalPayment.payment_initiated_at}>
                                                                        {new Date(externalPayment.payment_initiated_at).toLocaleString()}
                                                                    </time>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </li>
                                            )}

                                            {externalPayment.payment_completed_at && (
                                                <li>
                                                    <div className="relative pb-8">
                                                        <div className="relative flex space-x-3">
                                                            <div>
                                                                <span className={`h-8 w-8 rounded-full ${externalPayment.status === 'completed' ? 'bg-green-500' : 'bg-red-500'} flex items-center justify-center ring-8 ring-white`}>
                                                                    {externalPayment.status === 'completed' ? (
                                                                        <CheckCircle className="h-4 w-4 text-white" />
                                                                    ) : (
                                                                        <XCircle className="h-4 w-4 text-white" />
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                                                <div>
                                                                    <p className="text-sm text-gray-900 font-medium">
                                                                        Payment {externalPayment.status === 'completed' ? 'Completed' : 'Failed'}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                                        Payment {externalPayment.status === 'completed' ? 'successfully processed' : 'could not be completed'}
                                                                    </p>
                                                                </div>
                                                                <div className="whitespace-nowrap text-right text-sm text-gray-500">
                                                                    <time dateTime={externalPayment.payment_completed_at}>
                                                                        {new Date(externalPayment.payment_completed_at).toLocaleString()}
                                                                    </time>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Actions */}
                            <div className="bg-white shadow rounded-lg p-6">
                                <h3 className="text-sm font-medium text-gray-900 mb-4">Actions</h3>
                                <div className="space-y-3">
                                    {externalPayment.status === 'processing' && (
                                        <>
                                            <button
                                                onClick={reopenGateway}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-blue-600 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <ExternalLink className="h-4 w-4 mr-2" />
                                                Reopen Gateway
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus('completed')}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 bg-green-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                                            >
                                                <CheckCircle className="h-4 w-4 mr-2" />
                                                Mark as Completed
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus('failed')}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                                            >
                                                <XCircle className="h-4 w-4 mr-2" />
                                                Mark as Failed
                                            </button>
                                        </>
                                    )}
                                    {externalPayment.status === 'pending' && (
                                        <button
                                            onClick={reopenGateway}
                                            className="w-full inline-flex justify-center items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <ExternalLink className="h-4 w-4 mr-2" />
                                            Proceed to Payment
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Operator Info */}
                            <div className="bg-white shadow rounded-lg p-6">
                                <h3 className="text-sm font-medium text-gray-900 mb-4">Operator Information</h3>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="text-gray-500">Company:</span>
                                        <p className="font-medium text-gray-900 mt-1">{operator.CoyRemitterName}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">RC Number:</span>
                                        <p className="font-medium text-gray-900 mt-1">{operator.rc_number}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Email:</span>
                                        <p className="font-medium text-gray-900 mt-1">{operator.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* User Info */}
                            <div className="bg-white shadow rounded-lg p-6">
                                <h3 className="text-sm font-medium text-gray-900 mb-4">Initiated By</h3>
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                            <User className="h-6 w-6 text-gray-500" />
                                        </div>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900">{externalPayment.user?.name}</p>
                                        <p className="text-xs text-gray-500">{externalPayment.user?.email}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
