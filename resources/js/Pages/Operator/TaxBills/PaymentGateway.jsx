import React from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import {
    ArrowLeft,
    ChevronRight
} from 'lucide-react';

export default function PaymentGateway({ taxBill, operator }) {
    const { auth } = usePage().props;

    // Safe defaults
    const safeTaxBill = taxBill || {};
    const safeOperator = operator || {};

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN'
        }).format(amount || 0);
    };

    const paymentGateways = [
        {
            id: 'techpay',
            name: 'TechPay',
            subtitle: '',
            logo: '💳',
            url: 'https://test.techpay.ng/#/etax/make_payment/Webguid/',
            bgColor: 'bg-white',
            textColor: 'text-gray-900',
            subtitleColor: 'text-green-600'
        },
        {
            id: 'etranzact',
            name: 'ETranzact',
            subtitle: '',
            logo: '🏦',
            url: 'https://app.credodemo.com/etranzact-lirs?ref=',
            bgColor: 'bg-white',
            textColor: 'text-gray-900',
            subtitleColor: 'text-gray-500'
        },
        {
            id: 'upperlink',
            name: 'UPPERLINK',
            subtitle: 'Lagos State Payment Gateway',
            logo: '🔗',
            url: 'https://staging-govpay.radius.africa/payments/lagos/',
            bgColor: 'bg-white',
            textColor: 'text-gray-900',
            subtitleColor: 'text-blue-600'
        }
    ];

    const handleGatewayClick = async (gateway) => {
        try {
            // Generate the payment URL with bill reference
            let paymentUrl = '';

            if (gateway.id === 'techpay') {
                // TechPay format: base_url + bill_reference
                paymentUrl = `${gateway.url}${safeTaxBill.bill_reference}`;
            } else if (gateway.id === 'etranzact' || gateway.id === 'credo') {
                // ETranzact format: base_url + bill_reference + &type=webguid
                paymentUrl = `${gateway.url}${safeTaxBill.bill_reference}&type=webguid`;
            } else if (gateway.id === 'upperlink') {
                // UPPERLINK format: base_url + bill_reference
                paymentUrl = `${gateway.url}${safeTaxBill.bill_reference}`;
            }

            // Log payment attempt
            console.log('Redirecting to payment gateway:', {
                gateway: gateway.name,
                billReference: safeTaxBill.bill_reference,
                amount: safeTaxBill.total_amount,
                url: paymentUrl
            });

            // Redirect to payment gateway in the same window
            window.location.href = paymentUrl;

        } catch (error) {
            console.error('Payment gateway error:', error);
            alert('Failed to redirect to payment gateway. Please try again.');
        }
    };

    const handleGoBack = () => {
        router.get('/operator/tax-bills');
    };

    return (
        <AuthenticatedLayout>
            <Head title="Payment Channel" />

            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                onClick={handleGoBack}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                            <h1 className="text-xl font-medium text-gray-900">Payment Channel</h1>
                        </div>
                        <Button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm">
                            PAY TAX ONLINE
                        </Button>
                    </div>

                    {/* Pay Bill Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Pay Bill</h2>
                        <p className="text-gray-600 mb-4">
                            You are about to navigate to the payment platform and your bill reference has already been copied.
                        </p>
                        <p className="text-gray-800 font-medium">
                            Select a preferred payment channel
                        </p>
                    </div>

                    {/* Payment Gateways Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {paymentGateways.map((gateway) => (
                            <Card
                                key={gateway.id}
                                className="bg-white border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => handleGatewayClick(gateway)}
                            >
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="text-2xl">{gateway.logo}</div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">{gateway.name}</h3>
                                                {gateway.subtitle && (
                                                    <p className={`text-sm ${gateway.subtitleColor}`}>
                                                        {gateway.subtitle}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-gray-400" />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Bill Information */}
                    <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm text-gray-600">Bill Reference</p>
                                <p className="font-semibold text-gray-900">{safeTaxBill.bill_reference}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Amount Due</p>
                                <p className="font-semibold text-gray-900">
                                    {formatCurrency(safeTaxBill.total_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Due Date</p>
                                <p className="font-semibold text-gray-900">
                                    {safeTaxBill.due_date ? new Date(safeTaxBill.due_date).toLocaleDateString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
