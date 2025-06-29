import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/Components/ui/card';
import { Download, Printer, ArrowLeft } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function PaymentReference({ auth, paymentReference }) {
    const [isDownloading, setIsDownloading] = useState(false);
    const [isPrinting, setIsPrinting] = useState(false);

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        const element = document.getElementById('payment-reference-card');
        try {
            const canvas = await html2canvas(element, {
                scale: 2,
                logging: false,
                useCORS: true,
                backgroundColor: '#ffffff'
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            
            const imgWidth = 210;
            const imgHeight = canvas.height * imgWidth / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            pdf.save(`payment-reference-${paymentReference.bill_reference}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };

    const handlePrint = () => {
        setIsPrinting(true);
        window.print();
        setTimeout(() => setIsPrinting(false), 1000);
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Payment Reference" />
            
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800">Payment Reference Details</h2>
                        <div className="flex space-x-2">
                            <Button
                                variant="outline"
                                onClick={handlePrint}
                                disabled={isPrinting}
                            >
                                <Printer className="mr-2 h-4 w-4" />
                                {isPrinting ? 'Printing...' : 'Print'}
                            </Button>
                            <Button
                                onClick={handleDownloadPDF}
                                disabled={isDownloading}
                            >
                                <Download className="mr-2 h-4 w-4" />
                                {isDownloading ? 'Downloading...' : 'Download PDF'}
                            </Button>
                        </div>
                    </div>

                    <Card id="payment-reference-card" className="shadow-lg border-t-4 border-t-blue-600 print:shadow-none">
                        <CardHeader className="bg-gray-50 border-b">
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle className="text-2xl">Payment Reference</CardTitle>
                                    <CardDescription>Generated on {paymentReference.date}</CardDescription>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-xl">{paymentReference.bill_reference}</div>
                                    <div className="text-sm text-gray-500">Reference Number</div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6 pb-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="font-medium text-gray-500 mb-2">Taxpayer Information</h3>
                                    <div className="space-y-2">
                                        <div>
                                            <div className="text-sm text-gray-500">Taxpayer ID</div>
                                            <div className="font-medium">{paymentReference.tax_payer_id}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-500">Taxpayer Name</div>
                                            <div className="font-medium">{paymentReference.tax_payer_name}</div>
                                        </div>
                                        {paymentReference.taxpayer_count > 1 && (
                                            <div>
                                                <div className="text-sm text-gray-500">Number of Taxpayers</div>
                                                <div className="font-medium">{paymentReference.taxpayer_count}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-500 mb-2">Payment Information</h3>
                                    <div className="space-y-2">
                                        <div>
                                            <div className="text-sm text-gray-500">Agency</div>
                                            <div className="font-medium">{paymentReference.agency}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-500">Revenue</div>
                                            <div className="font-medium">{paymentReference.revenue}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-500">Payment Period</div>
                                            <div className="font-medium">{paymentReference.payment_period}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 border-t pt-6">
                                <h3 className="font-medium text-gray-500 mb-4">Amount Details</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="text-sm text-gray-500">Bill Amount</div>
                                        <div className="font-bold text-lg">{paymentReference.bill_amount}</div>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="text-sm text-gray-500">Amount Paid</div>
                                        <div className="font-bold text-lg">{paymentReference.amount_paid}</div>
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <div className="text-sm text-blue-600">Outstanding</div>
                                        <div className="font-bold text-lg text-blue-700">{paymentReference.outstanding}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-yellow-800">Payment Instructions</h3>
                                        <div className="mt-2 text-sm text-yellow-700">
                                            <p>Please quote the reference number when making payment. Payment can be made at any authorized bank or through the eTax portal.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="bg-gray-50 border-t flex justify-between">
                            <div className="text-sm text-gray-500">
                                Status: <span className="font-medium text-yellow-600 uppercase">{paymentReference.status}</span>
                            </div>
                            <div className="text-sm text-gray-500">
                                Generated via GTPro Portal
                            </div>
                        </CardFooter>
                    </Card>

                    <div className="mt-6 flex justify-between">
                        <Link href={route('operator.tax-bills.index')}>
                            <Button variant="outline">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Tax Bills
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
