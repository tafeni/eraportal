import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { 
    ArrowLeft, 
    Calendar, 
    User, 
    MessageSquare, 
    Paperclip, 
    Download, 
    Clock, 
    CheckCircle, 
    AlertCircle,
    FileText,
    Send,
    RefreshCw
} from 'lucide-react';

export default function ShowTicket({ auth, ticket, operator }) {
    const [isAddingResponse, setIsAddingResponse] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        message: ''
    });

    const getStatusBadgeColor = (status) => {
        switch(status) {
            case 'open': return 'bg-red-100 text-red-800';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800';
            case 'resolved': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityBadgeColor = (priority) => {
        switch(priority) {
            case 'low': return 'bg-blue-100 text-blue-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            case 'high': return 'bg-orange-100 text-orange-800';
            case 'urgent': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusIcon = (status) => {
        switch(status) {
            case 'open': return <AlertCircle className="h-4 w-4" />;
            case 'in_progress': return <RefreshCw className="h-4 w-4" />;
            case 'resolved': return <CheckCircle className="h-4 w-4" />;
            case 'closed': return <CheckCircle className="h-4 w-4" />;
            default: return <Clock className="h-4 w-4" />;
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleAddResponse = (e) => {
        e.preventDefault();
        post(route('operator.support.tickets.responses.store', ticket.id), {
            onSuccess: () => {
                reset();
                setIsAddingResponse(false);
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href={route('operator.support.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Support
                            </Button>
                        </Link>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                Support Ticket #{ticket.ticket_number}
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                {ticket.subject}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Badge className={getStatusBadgeColor(ticket.status)}>
                            {getStatusIcon(ticket.status)}
                            <span className="ml-1">{ticket.status.replace('_', ' ')}</span>
                        </Badge>
                        <Badge className={getPriorityBadgeColor(ticket.priority)}>
                            {ticket.priority} priority
                        </Badge>
                    </div>
                </div>
            }
        >
            <Head title={`Support Ticket #${ticket.ticket_number}`} />

            <div className="py-6">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Ticket Overview */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <FileText className="h-5 w-5 mr-2" />
                                        Ticket Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                                {ticket.subject}
                                            </h3>
                                            <div className="prose max-w-none text-gray-700">
                                                <p className="whitespace-pre-wrap">{ticket.description}</p>
                                            </div>
                                        </div>

                                        {/* Attachments */}
                                        {ticket.attachments && ticket.attachments.length > 0 && (
                                            <div className="border-t pt-4">
                                                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                                                    <Paperclip className="h-4 w-4 mr-2" />
                                                    Attachments ({ticket.attachments.length})
                                                </h4>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    {ticket.attachments.map((attachment) => (
                                                        <div key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                            <div className="flex items-center space-x-3">
                                                                <FileText className="h-4 w-4 text-gray-500" />
                                                                <div>
                                                                    <p className="text-sm font-medium text-gray-900">
                                                                        {attachment.original_filename || attachment.filename}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        {formatFileSize(attachment.file_size)}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <a
                                                                href={`/operator/support/attachments/${attachment.id}/download`}
                                                                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 px-3 text-blue-600 hover:text-blue-700"
                                                                title="Download attachment"
                                                            >
                                                                <Download className="h-4 w-4" />
                                                            </a>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Ticket Information Sidebar */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Ticket Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Ticket Number
                                        </label>
                                        <p className="mt-1 text-sm font-mono text-gray-900">
                                            #{ticket.ticket_number}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Status
                                        </label>
                                        <div className="mt-1">
                                            <Badge className={getStatusBadgeColor(ticket.status)}>
                                                {getStatusIcon(ticket.status)}
                                                <span className="ml-1">{ticket.status.replace('_', ' ')}</span>
                                            </Badge>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Priority
                                        </label>
                                        <div className="mt-1">
                                            <Badge className={getPriorityBadgeColor(ticket.priority)}>
                                                {ticket.priority}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Category
                                        </label>
                                        <p className="mt-1 text-sm text-gray-900 capitalize">
                                            {ticket.category}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Created
                                        </label>
                                        <p className="mt-1 text-sm text-gray-900 flex items-center">
                                            <Calendar className="h-4 w-4 mr-1" />
                                            {new Date(ticket.created_at).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>

                                    {ticket.resolved_at && (
                                        <div>
                                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                Resolved
                                            </label>
                                            <p className="mt-1 text-sm text-gray-900 flex items-center">
                                                <CheckCircle className="h-4 w-4 mr-1 text-green-600" />
                                                {new Date(ticket.resolved_at).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                            Operator
                                        </label>
                                        <p className="mt-1 text-sm text-gray-900 flex items-center">
                                            <User className="h-4 w-4 mr-1" />
                                            {operator.coy_remitter_name}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Quick Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Quick Actions</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="w-full justify-start"
                                        onClick={() => setIsAddingResponse(!isAddingResponse)}
                                    >
                                        <MessageSquare className="h-4 w-4 mr-2" />
                                        Add Response
                                    </Button>
                                    
                                    <Link href={route('operator.support.tickets.create')}>
                                        <Button variant="outline" size="sm" className="w-full justify-start">
                                            <FileText className="h-4 w-4 mr-2" />
                                            Create New Ticket
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Responses/Conversation */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <MessageSquare className="h-5 w-5 mr-2" />
                                Conversation
                            </CardTitle>
                            <CardDescription>
                                Communication history for this support ticket
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {ticket.responses && ticket.responses.length > 0 ? (
                                <div className="space-y-4">
                                    {ticket.responses.map((response) => (
                                        <div key={response.id} className="border-l-4 border-blue-200 pl-4 py-3">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-2">
                                                    <User className="h-4 w-4 text-gray-500" />
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {response.user.name}
                                                    </span>
                                                    <Badge variant="outline" className="text-xs">
                                                        {response.user.role === 'admin' ? 'Support Team' : 'You'}
                                                    </Badge>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(response.created_at).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                            <div className="prose max-w-none text-sm text-gray-700">
                                                <p className="whitespace-pre-wrap">{response.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <MessageSquare className="mx-auto h-12 w-12 text-gray-300" />
                                    <p className="mt-2 text-sm text-gray-500">
                                        No responses yet. Our support team will respond soon.
                                    </p>
                                </div>
                            )}

                            {/* Add Response Form */}
                            {isAddingResponse && (
                                <div className="mt-6 border-t pt-6">
                                    <form onSubmit={handleAddResponse} className="space-y-4">
                                        <div>
                                            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                                                Add Response
                                            </label>
                                            <textarea
                                                id="message"
                                                rows={4}
                                                value={data.message}
                                                onChange={(e) => setData('message', e.target.value)}
                                                placeholder="Type your response here..."
                                                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                                    errors.message ? 'border-red-300' : 'border-gray-300'
                                                }`}
                                                required
                                            />
                                            {errors.message && (
                                                <p className="mt-1 text-sm text-red-600 flex items-center">
                                                    <AlertCircle className="h-4 w-4 mr-1" />
                                                    {errors.message}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex justify-end space-x-3">
                                            <Button 
                                                type="button" 
                                                variant="outline"
                                                onClick={() => setIsAddingResponse(false)}
                                            >
                                                Cancel
                                            </Button>
                                            <Button 
                                                type="submit" 
                                                disabled={processing}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                {processing ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                        Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Send className="h-4 w-4 mr-2" />
                                                        Send Response
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
