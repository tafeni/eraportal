import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ArrowLeft,
    User,
    Calendar,
    Clock,
    AlertTriangle,
    MessageSquare,
    Paperclip,
    Send,
    Edit3,
    UserCheck,
    CheckCircle,
    XCircle,
    Eye,
    Download,
    Tag,
    Building
} from 'lucide-react';

export default function Show({ ticket, adminUsers }) {
    const [showResponseForm, setShowResponseForm] = useState(false);
    const [isInternalNote, setIsInternalNote] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        message: '',
        internal_note: false,
    });

    const { data: updateData, setData: setUpdateData, put, processing: updating } = useForm({
        status: ticket.status,
        priority: ticket.priority,
        assigned_to: ticket.assigned_to || '',
    });

    const handleResponseSubmit = (e) => {
        e.preventDefault();
        post(route('admin.support.add-response', ticket.id), {
            onSuccess: () => {
                reset();
                setShowResponseForm(false);
                setIsInternalNote(false);
            }
        });
    };

    const handleUpdateTicket = (field, value) => {
        const updatedData = { ...updateData, [field]: value };
        setUpdateData(updatedData);
        put(route('admin.support.update', ticket.id), {
            data: { [field]: value }
        });
    };

    const getStatusBadge = (status) => {
        const colors = {
            open: 'bg-red-100 text-red-800 border-red-200',
            in_progress: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            resolved: 'bg-green-100 text-green-800 border-green-200',
            closed: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return `px-3 py-1 text-sm font-medium rounded-full border ${colors[status] || colors.open}`;
    };

    const getPriorityBadge = (priority) => {
        const colors = {
            low: 'bg-blue-100 text-blue-800 border-blue-200',
            medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            high: 'bg-orange-100 text-orange-800 border-orange-200',
            urgent: 'bg-red-100 text-red-800 border-red-200'
        };
        return `px-3 py-1 text-sm font-medium rounded-full border ${colors[priority] || colors.medium}`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Support Ticket - ${ticket.ticket_number}`} />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <Link
                                    href={route('admin.support.index')}
                                    className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </Link>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">
                                        Ticket #{ticket.ticket_number}
                                    </h1>
                                    <p className="mt-1 text-gray-600">{ticket.subject}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <span className={getStatusBadge(ticket.status)}>
                                    {ticket.status.replace('_', ' ')}
                                </span>
                                <span className={getPriorityBadge(ticket.priority)}>
                                    {ticket.priority} priority
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Ticket Details */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <Building className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {ticket.operator?.CoyRemitterName || ticket.operator?.name || 'Unknown Operator'}
                                            </h3>
                                            <p className="text-sm text-gray-500">
                                                Category: {ticket.category} • Created {formatDate(ticket.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="prose max-w-none">
                                    <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                                </div>
                            </div>

                            {/* Conversation */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                                <div className="p-6 border-b border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                            <MessageSquare className="w-5 h-5 mr-2" />
                                            Conversation ({ticket.responses?.length || 0})
                                        </h3>
                                        <button
                                            onClick={() => setShowResponseForm(!showResponseForm)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            Add Response
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    {/* Response Form */}
                                    {showResponseForm && (
                                        <form onSubmit={handleResponseSubmit} className="bg-gray-50 rounded-lg p-4">
                                            <div className="mb-4">
                                                <label className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={isInternalNote}
                                                        onChange={(e) => {
                                                            setIsInternalNote(e.target.checked);
                                                            setData('internal_note', e.target.checked);
                                                        }}
                                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                    <span className="ml-2 text-sm text-gray-700">Internal note (not visible to operator)</span>
                                                </label>
                                            </div>
                                            <textarea
                                                value={data.message}
                                                onChange={(e) => setData('message', e.target.value)}
                                                placeholder="Type your response..."
                                                rows={4}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                required
                                            />
                                            {errors.message && (
                                                <p className="mt-1 text-sm text-red-600">{errors.message}</p>
                                            )}
                                            <div className="mt-4 flex items-center justify-end space-x-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowResponseForm(false)}
                                                    className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                                >
                                                    {processing ? 'Sending...' : 'Send Response'}
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {/* Responses */}
                                    {ticket.responses && ticket.responses.length > 0 ? (
                                        <div className="space-y-4">
                                            {ticket.responses.map((response) => (
                                                <div
                                                    key={response.id}
                                                    className={`p-4 rounded-lg ${
                                                        response.is_internal
                                                            ? 'bg-yellow-50 border-l-4 border-yellow-400'
                                                            : 'bg-blue-50 border-l-4 border-blue-400'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div className="flex items-center space-x-2">
                                                            <div className="p-1 bg-white rounded-full">
                                                                <User className="w-4 h-4 text-gray-600" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-900">
                                                                    {response.user?.name || 'System'}
                                                                </p>
                                                                <p className="text-xs text-gray-500">
                                                                    {formatDate(response.created_at)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        {response.is_internal && (
                                                            <span className="px-2 py-1 text-xs bg-yellow-200 text-yellow-800 rounded-full">
                                                                Internal
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="prose max-w-none">
                                                        <p className="text-gray-700 whitespace-pre-wrap">{response.message}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                            <p className="text-gray-500">No responses yet</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Ticket Actions */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Management</h3>

                                <div className="space-y-4">
                                    {/* Status */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                        <select
                                            value={updateData.status}
                                            onChange={(e) => handleUpdateTicket('status', e.target.value)}
                                            disabled={updating}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="open">Open</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="resolved">Resolved</option>
                                            <option value="closed">Closed</option>
                                        </select>
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                                        <select
                                            value={updateData.priority}
                                            onChange={(e) => handleUpdateTicket('priority', e.target.value)}
                                            disabled={updating}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="urgent">Urgent</option>
                                        </select>
                                    </div>

                                    {/* Assignment */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                                        <select
                                            value={updateData.assigned_to}
                                            onChange={(e) => handleUpdateTicket('assigned_to', e.target.value)}
                                            disabled={updating}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="">Unassigned</option>
                                            {adminUsers.map(user => (
                                                <option key={user.id} value={user.id}>{user.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Ticket Information */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Information</h3>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Ticket Number</span>
                                        <span className="text-sm font-medium text-gray-900">{ticket.ticket_number}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Category</span>
                                        <span className="text-sm font-medium text-gray-900">{ticket.category}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Created</span>
                                        <span className="text-sm font-medium text-gray-900">
                                            {formatDate(ticket.created_at)}
                                        </span>
                                    </div>

                                    {ticket.resolved_at && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Resolved</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {formatDate(ticket.resolved_at)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
