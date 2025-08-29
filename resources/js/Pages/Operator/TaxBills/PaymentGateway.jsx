import React, { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { 
    ArrowLeft, 
    CreditCard, 
    Shield, 
    Clock, 
    CheckCircle,
    ExternalLink,
    Banknote,
    Globe,
    Lock
} from 'lucide-react';

export default function PaymentGateway({ taxBill, operator }) {
    const { auth } = usePage().props;
    const [selectedGateway, setSelectedGateway] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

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
            description: 'Secure online payment gateway with instant processing',
            logo: '🏦',
            features: ['Instant Processing', 'Bank Transfer', 'Card Payment', '24/7 Support'],
            processingTime: 'Instant',
            fees: 'Low fees',
            color: 'blue',
            url: 'https://test.techpay.ng/#/etax/make_payment/Webguid/',
            status: 'active'
        },
        {
            id: 'etranzact',
            name: 'ETranzact',
            description: 'Trusted payment solution for government transactions',
            logo: '💳',
            features: ['Government Approved', 'Multiple Banks', 'Secure SSL', 'Receipt Generation'],
            processingTime: '1-3 minutes',
            fees: 'Standard rates',
            color: 'green',
            url: 'https://app.credodemo.com/etranzact-lirs?ref=',
            status: 'active'
        }
    ];

    const handleGatewaySelect = (gateway) => {
        setSelectedGateway(gateway);
    };

    const handleProceedToPayment = async () => {
        if (!selectedGateway) {
            alert('Please select a payment gateway');
            return;
        }

        setIsProcessing(true);

        try {
            // Generate the payment URL with bill reference
            let paymentUrl = '';
            
            if (selectedGateway.id === 'techpay') {
                // TechPay format: base_url + bill_reference
                paymentUrl = `${selectedGateway.url}${safeTaxBill.bill_reference}`;
            } else if (selectedGateway.id === 'etranzact') {
                // ETranzact format: base_url + bill_reference + &type=webguid
                paymentUrl = `${selectedGateway.url}${safeTaxBill.bill_reference}&type=webguid`;
            }

            // Log payment attempt
            console.log('Redirecting to payment gateway:', {
                gateway: selectedGateway.name,
                billReference: safeTaxBill.bill_reference,
                amount: safeTaxBill.total_amount,
                url: paymentUrl
            });

            // Redirect to payment gateway in the same window
            window.location.href = paymentUrl;

        } catch (error) {
            console.error('Payment gateway error:', error);
            alert('Failed to redirect to payment gateway. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleGoBack = () => {
        router.get('/operator/tax-bills');
    };

    const getGatewayCardStyle = (gateway) => {
        const baseStyle = "cursor-pointer transition-all duration-200 hover:shadow-lg border-2";
        
        if (selectedGateway?.id === gateway.id) {
            switch (gateway.color) {
                case 'blue':
                    return `${baseStyle} border-blue-500 bg-blue-50 shadow-lg`;
                case 'green':
                    return `${baseStyle} border-green-500 bg-green-50 shadow-lg`;
                default:
                    return `${baseStyle} border-gray-500 bg-gray-50 shadow-lg`;
            }
        }
        
        return `${baseStyle} border-gray-200 hover:border-gray-300`;
    };

    const getGatewayButtonStyle = (gateway) => {
        switch (gateway.color) {
            case 'blue':
                return selectedGateway?.id === gateway.id 
                    ? "bg-blue-600 hover:bg-blue-700 text-white" 
                    : "bg-blue-100 text-blue-600 hover:bg-blue-200";
            case 'green':
                return selectedGateway?.id === gateway.id 
                    ? "bg-green-600 hover:bg-green-700 text-white" 
                    : "bg-green-100 text-green-600 hover:bg-green-200";
            default:
                return "bg-gray-100 text-gray-600 hover:bg-gray-200";
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Payment Gateway Selection" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Header */}
                    <div className="flex items-center space-x-4">
                        <Button 
                            variant="outline" 
                            onClick={handleGoBack}
                            className="flex items-center space-x-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Tax Bills</span>
                        </Button>
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-900">
                                Select Payment Gateway
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                Choose your preferred payment method for tax bill settlement
                            </p>
                        </div>
                    </div>

                    {/* Bill Summary */}
                    <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Banknote className="h-5 w-5 text-purple-600" />
                                <span>Tax Bill Summary</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-1">
                                    <p className="text-sm text-gray-600">Bill Reference</p>
                                    <p className="font-semibold text-gray-900">{safeTaxBill.bill_reference}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-gray-600">Amount Due</p>
                                    <p className="font-bold text-2xl text-purple-600">
                                        {formatCurrency(safeTaxBill.total_amount)}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-gray-600">Due Date</p>
                                    <p className="font-semibold text-gray-900">
                                        {safeTaxBill.due_date ? new Date(safeTaxBill.due_date).toLocaleDateString() : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Gateway Selection */}
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Available Payment Gateways</h3>
                            <p className="text-sm text-gray-600">Select a secure payment gateway to complete your transaction</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {paymentGateways.map((gateway) => (
                                <Card 
                                    key={gateway.id}
                                    className={getGatewayCardStyle(gateway)}
                                    onClick={() => handleGatewaySelect(gateway)}
                                >
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="text-3xl">{gateway.logo}</div>
                                                <div>
                                                    <CardTitle className="text-lg">{gateway.name}</CardTitle>
                                                    <CardDescription className="text-sm">
                                                        {gateway.description}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                            {selectedGateway?.id === gateway.id && (
                                                <CheckCircle className="h-6 w-6 text-green-500" />
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {/* Features */}
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-2">Features:</p>
                                            <div className="flex flex-wrap gap-1">
                                                {gateway.features.map((feature, index) => (
                                                    <Badge 
                                                        key={index} 
                                                        variant="secondary" 
                                                        className="text-xs"
                                                    >
                                                        {feature}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Gateway Info */}
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="flex items-center space-x-2">
                                                <Clock className="h-4 w-4 text-gray-500" />
                                                <span className="text-gray-600">{gateway.processingTime}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <CreditCard className="h-4 w-4 text-gray-500" />
                                                <span className="text-gray-600">{gateway.fees}</span>
                                            </div>
                                        </div>

                                        {/* Security Badge */}
                                        <div className="flex items-center space-x-2 text-sm text-green-600">
                                            <Shield className="h-4 w-4" />
                                            <span>SSL Secured & Encrypted</span>
                                        </div>

                                        {/* Select Button */}
                                        <Button 
                                            className={`w-full ${getGatewayButtonStyle(gateway)}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleGatewaySelect(gateway);
                                            }}
                                        >
                                            {selectedGateway?.id === gateway.id ? (
                                                <>
                                                    <CheckCircle className="h-4 w-4 mr-2" />
                                                    Selected
                                                </>
                                            ) : (
                                                <>
                                                    <CreditCard className="h-4 w-4 mr-2" />
                                                    Select Gateway
                                                </>
                                            )}
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Security Notice */}
                    <Card className="bg-gray-50 border-gray-200">
                        <CardContent className="pt-6">
                            <div className="flex items-start space-x-3">
                                <Lock className="h-5 w-5 text-gray-500 mt-0.5" />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-gray-900">Secure Payment Processing</p>
                                    <p className="text-xs text-gray-600">
                                        All payments are processed through secure, encrypted channels. Your financial information is protected with industry-standard security measures.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex justify-between items-center pt-6">
                        <Button 
                            variant="outline" 
                            onClick={handleGoBack}
                            className="flex items-center space-x-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Cancel</span>
                        </Button>

                        <Button 
                            onClick={handleProceedToPayment}
                            disabled={!selectedGateway || isProcessing}
                            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8"
                        >
                            {isProcessing ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Proceed to Payment
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
