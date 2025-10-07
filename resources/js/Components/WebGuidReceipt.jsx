import React from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Download, Check, AlertCircle, Eye } from 'lucide-react';
import { router } from '@inertiajs/react';

export default function WebGuidReceipt({ webGuidData, onClose }) {
    if (!webGuidData) return null;
    
    const isSuccess = webGuidData.Status === 'SUCCESS';
    
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    
    const handleDownload = () => {
        // Create a text representation of the receipt
        const receiptContent = `
WebGuid Receipt
--------------
WebGuid: ${webGuidData.WebGuid || 'N/A'}
Status: ${webGuidData.Status || 'N/A'}
Response: ${webGuidData.ResponseDesc || 'N/A'}
Message: ${webGuidData.StatusMessage || 'N/A'}
Date: ${formatDate(new Date())}
        `.trim();
        
        // Create a Blob with the receipt content
        const blob = new Blob([receiptContent], { type: 'text/plain' });
        
        // Create a download link and trigger the download
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `webguid-receipt-${webGuidData.WebGuid || 'unknown'}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleViewBill = () => {
        // Close the modal first
        onClose();
        // Redirect to tax bills index page using Inertia route helper
        router.visit(route('operator.tax-bills.index'));
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-lg mx-auto">
                <CardHeader className={`${isSuccess ? 'bg-green-50' : 'bg-red-50'} border-b`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            {isSuccess ? (
                                <Check className="h-5 w-5 text-green-500" />
                            ) : (
                                <AlertCircle className="h-5 w-5 text-red-500" />
                            )}
                            <CardTitle className={isSuccess ? 'text-green-700' : 'text-red-700'}>
                                WebGuid {isSuccess ? 'Created Successfully' : 'Creation Failed'}
                            </CardTitle>
                        </div>
                    </div>
                    <CardDescription>
                        {isSuccess 
                            ? 'Your WebGuid has been successfully created. You can download the receipt below.'
                            : 'There was an issue creating your WebGuid. Please check the details below.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-500">WebGuid</h3>
                        <p className="text-lg font-semibold">{webGuidData.WebGuid || 'N/A'}</p>
                    </div>
                    
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-500">Status</h3>
                        <p className={`text-lg font-semibold ${isSuccess ? 'text-green-600' : 'text-red-600'}`}>
                            {webGuidData.Status || 'N/A'}
                        </p>
                    </div>
                    
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-500">Response</h3>
                        <p className="text-lg">{webGuidData.ResponseDesc || 'N/A'}</p>
                    </div>
                    
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-500">Message</h3>
                        <p className="text-lg">{webGuidData.StatusMessage || 'N/A'}</p>
                    </div>
                    
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium text-gray-500">Date</h3>
                        <p className="text-lg">{formatDate(new Date())}</p>
                    </div>
                    
                    <div className="flex justify-between pt-4">
                        <Button 
                            variant="outline" 
                            onClick={handleViewBill}
                            className="flex items-center space-x-2"
                        >
                            <Eye className="h-4 w-4" />
                            <span>View Bill</span>
                        </Button>
                        
                        {isSuccess && (
                            <Button 
                                onClick={handleDownload}
                                className="flex items-center space-x-2"
                            >
                                <Download className="h-4 w-4" />
                                <span>Download Receipt</span>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
