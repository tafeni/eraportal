import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CreditCard, ArrowLeft, Info, ExternalLink } from 'lucide-react';
import axios from 'axios';

export default function Create({ operator }) {
    const { data, setData, post, processing, errors } = useForm({
        bill_reference: '',
        payment_gateway: 'techpay',
        amount: '',
        description: '',
    });

    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);

        try {
            const response = await axios.post(route('operator.external-payments.store'), data);

            if (response.data.success) {
                // Open payment gateway in new tab
                window.open(response.data.gateway_url, '_blank');

                // Redirect to external payments list
                setTimeout(() => {
                    window.location.href = route('operator.external-payments.index');
                }, 1000);
            }
        } catch (error) {
            console.error('Error:', error);
            setIsProcessing(false);
            
            if (error.response?.data?.errors) {
                // Handle validation errors
                alert('Validation errors occurred. Please check your inputs.');
            } else {
                alert('An error occurred. Please try again.');
            }
        }
    };

    const gatewayInfo = {
        techpay: {
            name: 'TechPay',
            url: 'https://test.techpay.ng',
            color: 'purple',
            description: 'Fast and secure payment processing',
        },
        etranzact: {
            name: 'ETranzact',
            url: 'https://app.credodemo.com',
            color: 'indigo',
            description: 'Reliable payment gateway solution',
        },
        upperlink: {
            name: 'Upperlink',
            url: 'https://ebs.upperlinkng.com',
            color: 'blue',
            description: 'Efficient e-billing and payment platform',
        },
    };

    const selectedGateway = gatewayInfo[data.payment_gateway];

    return (
        <AuthenticatedLayout>
            <Head title="New External Payment" />

            <div className="py-6">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link
                            href={route('operator.external-payments.index')}
                            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to External Payments
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900">New External Payment</h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Process payment with an externally generated bill reference
                        </p>
                    </div>

                    {/* Info Alert */}
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <Info className="h-5 w-5 text-blue-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-blue-700">
                                    <strong>Important:</strong> Use this interface to process payments for bill references 
                                    generated outside the GamingTaxPro system. All transactions will be recorded for audit purposes.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Form Card */}
                    <div className="bg-white shadow rounded-lg">
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 space-y-6">
                                {/* Operator Information */}
                                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                    <h3 className="text-sm font-medium text-gray-900 mb-2">Operator Information</h3>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-500">Company:</span>
                                            <span className="ml-2 font-medium text-gray-900">{operator.CoyRemitterName}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">RC Number:</span>
                                            <span className="ml-2 font-medium text-gray-900">{operator.rc_number}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Bill Reference */}
                                <div>
                                    <label htmlFor="bill_reference" className="block text-sm font-medium text-gray-700 mb-2">
                                        Bill Reference <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="bill_reference"
                                        value={data.bill_reference}
                                        onChange={(e) => setData('bill_reference', e.target.value)}
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Enter externally generated bill reference"
                                        required
                                    />
                                    {errors.bill_reference && (
                                        <p className="mt-1 text-sm text-red-600">{errors.bill_reference}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-500">
                                        Enter the unique bill reference generated from an external source
                                    </p>
                                </div>

                                {/* Payment Gateway Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Payment Gateway <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {Object.entries(gatewayInfo).map(([key, info]) => (
                                            <div
                                                key={key}
                                                onClick={() => setData('payment_gateway', key)}
                                                className={`relative rounded-lg border-2 p-4 cursor-pointer transition-all ${
                                                    data.payment_gateway === key
                                                        ? `border-${info.color}-500 bg-${info.color}-50`
                                                        : 'border-gray-300 hover:border-gray-400'
                                                }`}
                                            >
                                                <div className="flex items-start">
                                                    <input
                                                        type="radio"
                                                        name="payment_gateway"
                                                        value={key}
                                                        checked={data.payment_gateway === key}
                                                        onChange={() => setData('payment_gateway', key)}
                                                        className="mt-1"
                                                    />
                                                    <div className="ml-3 flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <h4 className="text-sm font-medium text-gray-900">{info.name}</h4>
                                                                <p className="text-xs text-gray-500 mt-1">{info.description}</p>
                                                            </div>
                                                            <CreditCard className={`h-5 w-5 text-${info.color}-600`} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {errors.payment_gateway && (
                                        <p className="mt-1 text-sm text-red-600">{errors.payment_gateway}</p>
                                    )}
                                </div>

                                {/* Amount (Optional) */}
                                <div>
                                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                                        Amount (Optional)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₦</span>
                                        <input
                                            type="number"
                                            id="amount"
                                            value={data.amount}
                                            onChange={(e) => setData('amount', e.target.value)}
                                            className="pl-8 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                        />
                                    </div>
                                    {errors.amount && (
                                        <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-500">
                                        Enter the payment amount for record keeping (optional)
                                    </p>
                                </div>

                                {/* Description */}
                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                        Description (Optional)
                                    </label>
                                    <textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        rows="3"
                                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="Add any notes or description about this payment..."
                                    />
                                    {errors.description && (
                                        <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                    )}
                                </div>

                                {/* Gateway Preview */}
                                <div className={`bg-gradient-to-r from-${selectedGateway.color}-50 to-${selectedGateway.color}-100 border border-${selectedGateway.color}-200 rounded-lg p-4`}>
                                    <div className="flex items-start">
                                        <ExternalLink className={`h-5 w-5 text-${selectedGateway.color}-600 mt-0.5`} />
                                        <div className="ml-3 flex-1">
                                            <h4 className={`text-sm font-medium text-${selectedGateway.color}-900`}>
                                                Payment Gateway: {selectedGateway.name}
                                            </h4>
                                            <p className="text-xs text-gray-600 mt-1">
                                                After clicking "Proceed to Payment", you will be redirected to {selectedGateway.name} 
                                                in a new tab to complete the payment process.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                                <Link
                                    href={route('operator.external-payments.index')}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing || isProcessing}
                                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 border border-transparent rounded-md font-semibold text-sm text-white hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {(processing || isProcessing) ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <ExternalLink className="h-4 w-4 mr-2" />
                                            Proceed to Payment
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Help Text */}
                    <div className="mt-6 bg-white shadow rounded-lg p-6">
                        <h3 className="text-sm font-medium text-gray-900 mb-3">How It Works</h3>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                            <li>Enter the external bill reference you received</li>
                            <li>Select your preferred payment gateway (TechPay or ETranzact)</li>
                            <li>Optionally provide the payment amount and description</li>
                            <li>Click "Proceed to Payment" to open the gateway in a new tab</li>
                            <li>Complete the payment on the gateway's website</li>
                            <li>Return here to view your payment history</li>
                        </ol>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
