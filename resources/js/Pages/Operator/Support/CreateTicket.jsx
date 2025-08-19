import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { 
    ArrowLeft, 
    Upload, 
    X, 
    AlertCircle, 
    CheckCircle, 
    FileText,
    Paperclip,
    Send
} from 'lucide-react';

export default function CreateTicket({ auth, operator }) {
    const [attachments, setAttachments] = useState([]);
    const { data, setData, post, processing, errors, reset } = useForm({
        subject: '',
        category: '',
        priority: 'medium',
        description: '',
        attachments: []
    });

    const categories = [
        { value: 'technical', label: 'Technical Issues', description: 'System errors, bugs, or technical problems' },
        { value: 'billing', label: 'Billing & Payments', description: 'Tax bills, payments, or financial queries' },
        { value: 'account', label: 'Account Management', description: 'Profile updates, access issues, or account settings' },
        { value: 'general', label: 'General Support', description: 'General questions or other inquiries' }
    ];

    const priorities = [
        { value: 'low', label: 'Low', color: 'bg-blue-100 text-blue-800', description: 'General questions, minor issues' },
        { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800', description: 'Standard support requests' },
        { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800', description: 'Important issues affecting operations' },
        { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-800', description: 'Critical issues requiring immediate attention' }
    ];

    const handleFileUpload = (event) => {
        const files = Array.from(event.target.files);
        const newAttachments = files.map(file => ({
            file,
            name: file.name,
            size: file.size,
            id: Math.random().toString(36).substr(2, 9)
        }));
        
        setAttachments(prev => [...prev, ...newAttachments]);
        setData('attachments', [...attachments, ...files]);
    };

    const removeAttachment = (attachmentId) => {
        const updatedAttachments = attachments.filter(att => att.id !== attachmentId);
        setAttachments(updatedAttachments);
        setData('attachments', updatedAttachments.map(att => att.file));
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('subject', data.subject);
        formData.append('category', data.category);
        formData.append('priority', data.priority);
        formData.append('description', data.description);
        
        attachments.forEach((attachment, index) => {
            formData.append(`attachments[${index}]`, attachment.file);
        });

        post(route('operator.support.tickets.store'), {
            data: formData,
            forceFormData: true,
            onSuccess: () => {
                reset();
                setAttachments([]);
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center space-x-4">
                    <Link href={route('operator.support.index')}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Support
                        </Button>
                    </Link>
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Create Support Ticket
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Describe your issue and we'll help you resolve it
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Create Support Ticket" />

            <div className="py-6">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Ticket Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <FileText className="h-5 w-5 mr-2" />
                                    Ticket Information
                                </CardTitle>
                                <CardDescription>
                                    Provide details about your support request
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                
                                {/* Subject */}
                                <div>
                                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                                        Subject *
                                    </label>
                                    <input
                                        type="text"
                                        id="subject"
                                        value={data.subject}
                                        onChange={(e) => setData('subject', e.target.value)}
                                        placeholder="Brief description of your issue"
                                        className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.subject ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                        required
                                    />
                                    {errors.subject && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-4 w-4 mr-1" />
                                            {errors.subject}
                                        </p>
                                    )}
                                </div>

                                {/* Category */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Category *
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {categories.map((category) => (
                                            <div
                                                key={category.value}
                                                className={`relative border rounded-lg p-4 cursor-pointer transition-all ${
                                                    data.category === category.value
                                                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                }`}
                                                onClick={() => setData('category', category.value)}
                                            >
                                                <input
                                                    type="radio"
                                                    name="category"
                                                    value={category.value}
                                                    checked={data.category === category.value}
                                                    onChange={(e) => setData('category', e.target.value)}
                                                    className="sr-only"
                                                />
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h3 className="text-sm font-medium text-gray-900">
                                                            {category.label}
                                                        </h3>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {category.description}
                                                        </p>
                                                    </div>
                                                    {data.category === category.value && (
                                                        <CheckCircle className="h-5 w-5 text-blue-600" />
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {errors.category && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-4 w-4 mr-1" />
                                            {errors.category}
                                        </p>
                                    )}
                                </div>

                                {/* Priority */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Priority *
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {priorities.map((priority) => (
                                            <div
                                                key={priority.value}
                                                className={`relative border rounded-lg p-3 cursor-pointer transition-all ${
                                                    data.priority === priority.value
                                                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                }`}
                                                onClick={() => setData('priority', priority.value)}
                                            >
                                                <input
                                                    type="radio"
                                                    name="priority"
                                                    value={priority.value}
                                                    checked={data.priority === priority.value}
                                                    onChange={(e) => setData('priority', e.target.value)}
                                                    className="sr-only"
                                                />
                                                <div className="text-center">
                                                    <Badge className={`${priority.color} mb-2`}>
                                                        {priority.label}
                                                    </Badge>
                                                    <p className="text-xs text-gray-600">
                                                        {priority.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {errors.priority && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-4 w-4 mr-1" />
                                            {errors.priority}
                                        </p>
                                    )}
                                </div>

                                {/* Description */}
                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        id="description"
                                        rows={6}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Please provide detailed information about your issue, including steps to reproduce if applicable..."
                                        className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.description ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                        required
                                    />
                                    <p className="mt-1 text-xs text-gray-500">
                                        Minimum 10 characters required
                                    </p>
                                    {errors.description && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-4 w-4 mr-1" />
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* File Attachments */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Paperclip className="h-5 w-5 mr-2" />
                                    Attachments (Optional)
                                </CardTitle>
                                <CardDescription>
                                    Upload screenshots, documents, or other files to help us understand your issue
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    
                                    {/* File Upload Area */}
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                                        <input
                                            type="file"
                                            multiple
                                            onChange={handleFileUpload}
                                            className="hidden"
                                            id="file-upload"
                                            accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt,.zip"
                                        />
                                        <label htmlFor="file-upload" className="cursor-pointer">
                                            <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                            <p className="text-sm text-gray-600">
                                                <span className="font-medium text-blue-600 hover:text-blue-500">
                                                    Click to upload files
                                                </span> or drag and drop
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                PNG, JPG, PDF, DOC up to 10MB each
                                            </p>
                                        </label>
                                    </div>

                                    {/* Uploaded Files List */}
                                    {attachments.length > 0 && (
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium text-gray-700">Uploaded Files:</h4>
                                            {attachments.map((attachment) => (
                                                <div key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center space-x-3">
                                                        <FileText className="h-4 w-4 text-gray-500" />
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {attachment.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                {formatFileSize(attachment.size)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeAttachment(attachment.id)}
                                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {errors.attachments && (
                                        <p className="text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-4 w-4 mr-1" />
                                            {errors.attachments}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submit Button */}
                        <div className="flex justify-end space-x-4">
                            <Link href={route('operator.support.index')}>
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button 
                                type="submit" 
                                disabled={processing}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {processing ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Creating Ticket...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4 mr-2" />
                                        Create Support Ticket
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
