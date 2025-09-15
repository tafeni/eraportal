import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Ticket,
    Users,
    Clock,
    CheckCircle,
    AlertTriangle,
    Search,
    Filter,
    Download,
    UserCheck,
    MessageSquare,
    Calendar,
    Eye,
    Edit3,
    MoreVertical,
    CheckSquare,
    Square
} from 'lucide-react';

export default function Index({ tickets, stats, adminUsers, filters }) {
    const [selectedTickets, setSelectedTickets] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [activeFilters, setActiveFilters] = useState(filters);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.support.index'), {
            ...activeFilters,
            search: searchQuery
        });
    };

    const handleFilterChange = (key, value) => {
        const newFilters = { ...activeFilters, [key]: value };
        setActiveFilters(newFilters);
        router.get(route('admin.support.index'), newFilters);
    };

    const handleTicketSelect = (ticketId) => {
        setSelectedTickets(prev =>
            prev.includes(ticketId)
                ? prev.filter(id => id !== ticketId)
                : [...prev, ticketId]
        );
    };

    const handleExport = () => {
        // Build query string from active filters
        const params = new URLSearchParams();
        Object.keys(activeFilters).forEach(key => {
            if (activeFilters[key] && activeFilters[key] !== '') {
                params.append(key, activeFilters[key]);
            }
        });
        
        // Create export URL with filters
        const exportUrl = route('admin.support.export') + (params.toString() ? '?' + params.toString() : '');
        
        // Open in new window to trigger download
        window.open(exportUrl, '_blank');
    };

    const handleSelectAll = () => {
        if (selectedTickets.length === tickets.data.length) {
            setSelectedTickets([]);
        } else {
            setSelectedTickets(tickets.data.map(ticket => ticket.id));
        }
    };

    const handleBulkAction = (action, value = null) => {
        router.post(route('admin.support.bulk-update'), {
            ticket_ids: selectedTickets,
            action: action,
            value: value
        }, {
            onSuccess: () => {
                setSelectedTickets([]);
                setShowBulkActions(false);
            }
        });
    };

    const getStatusBadge = (status) => {
        const colors = {
            open: 'bg-red-100 text-red-800 border-red-200',
            in_progress: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            resolved: 'bg-green-100 text-green-800 border-green-200',
            closed: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return `px-2 py-1 text-xs font-medium rounded-full border ${colors[status] || colors.open}`;
    };

    const getPriorityBadge = (priority) => {
        const colors = {
            low: 'bg-blue-100 text-blue-800 border-blue-200',
            medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            high: 'bg-orange-100 text-orange-800 border-orange-200',
            urgent: 'bg-red-100 text-red-800 border-red-200'
        };
        return `px-2 py-1 text-xs font-medium rounded-full border ${colors[priority] || colors.medium}`;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Support Management" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Support Management</h1>
                                <p className="mt-2 text-gray-600">Manage and respond to operator support tickets</p>
                            </div>
                            <div className="flex items-center space-x-4">
                                <Link
                                    href={route('admin.support.analytics')}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                >
                                    View Analytics
                                </Link>
                                <button
                                    onClick={handleExport}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    Export
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Ticket className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.total_tickets}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <AlertTriangle className="w-6 h-6 text-red-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Open</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.open_tickets}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-yellow-100 rounded-lg">
                                    <Clock className="w-6 h-6 text-yellow-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">In Progress</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.in_progress_tickets}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Resolved</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.resolved_tickets}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <AlertTriangle className="w-6 h-6 text-purple-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Urgent</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.urgent_tickets}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-indigo-100 rounded-lg">
                                    <Clock className="w-6 h-6 text-indigo-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Avg Response</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.avg_response_time}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                            <form onSubmit={handleSearch} className="flex-1 max-w-lg">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Search tickets..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </form>

                            <div className="flex items-center space-x-4">
                                <select
                                    value={activeFilters.status || ''}
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Status</option>
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>

                                <select
                                    value={activeFilters.priority || ''}
                                    onChange={(e) => handleFilterChange('priority', e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Priority</option>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>

                                <select
                                    value={activeFilters.assigned_to || ''}
                                    onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Assignees</option>
                                    <option value="unassigned">Unassigned</option>
                                    {adminUsers.map(user => (
                                        <option key={user.id} value={user.id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Bulk Actions */}
                    {selectedTickets.length > 0 && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-blue-900">
                                    {selectedTickets.length} ticket(s) selected
                                </span>
                                <div className="flex items-center space-x-2">
                                    <select
                                        onChange={(e) => {
                                            if (e.target.value === 'assign') setShowBulkActions(true);
                                            else handleBulkAction(e.target.value);
                                        }}
                                        className="text-sm border border-blue-300 rounded px-3 py-1"
                                    >
                                        <option value="">Bulk Actions</option>
                                        <option value="assign">Assign To...</option>
                                        <option value="status">Change Status...</option>
                                        <option value="priority">Change Priority...</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tickets Table */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left">
                                            <button
                                                onClick={handleSelectAll}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                {selectedTickets.length === tickets.data.length ? (
                                                    <CheckSquare className="w-5 h-5" />
                                                ) : (
                                                    <Square className="w-5 h-5" />
                                                )}
                                            </button>
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Ticket
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Operator
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Priority
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Assigned To
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Created
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {tickets.data.map((ticket) => (
                                        <tr key={ticket.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleTicketSelect(ticket.id)}
                                                    className="text-gray-400 hover:text-gray-600"
                                                >
                                                    {selectedTickets.includes(ticket.id) ? (
                                                        <CheckSquare className="w-5 h-5 text-blue-600" />
                                                    ) : (
                                                        <Square className="w-5 h-5" />
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {ticket.ticket_number}
                                                    </div>
                                                    <div className="text-sm text-gray-500 truncate max-w-xs">
                                                        {ticket.subject}
                                                    </div>
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        {ticket.category}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {ticket.operator?.CoyRemitterName || ticket.operator?.name || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={getStatusBadge(ticket.status)}>
                                                    {ticket.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={getPriorityBadge(ticket.priority)}>
                                                    {ticket.priority}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {ticket.assigned_to ? ticket.assigned_to.name : (
                                                        <span className="text-gray-400 italic">Unassigned</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(ticket.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-2">
                                                    <Link
                                                        href={route('admin.support.show', ticket.id)}
                                                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                                        title="View Ticket"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {tickets.links && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-700">
                                        Showing {tickets.from} to {tickets.to} of {tickets.total} results
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {tickets.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 text-sm rounded-md ${
                                                    link.active
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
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
