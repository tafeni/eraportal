import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { 
    Bell, 
    CheckCircle, 
    AlertTriangle, 
    Info, 
    XCircle, 
    Clock, 
    Eye, 
    ExternalLink,
    Filter,
    Search,
    MoreVertical,
    Check,
    Trash2,
    Archive
} from 'lucide-react';

export default function Index({ notifications, stats }) {
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter notifications based on selected filter and search query
    const filteredNotifications = notifications.filter(notification => {
        const matchesFilter = selectedFilter === 'all' || 
            (selectedFilter === 'unread' && !notification.read_at) ||
            (selectedFilter === 'read' && notification.read_at) ||
            (selectedFilter === notification.type);
        
        const matchesSearch = searchQuery === '' || 
            notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            notification.message.toLowerCase().includes(searchQuery.toLowerCase());
        
        return matchesFilter && matchesSearch;
    });

    // Get notification icon based on type
    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-6 h-6 text-green-500" />;
            case 'warning':
                return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
            case 'error':
                return <XCircle className="w-6 h-6 text-red-500" />;
            case 'info':
            default:
                return <Info className="w-6 h-6 text-blue-500" />;
        }
    };

    // Get notification background color based on type
    const getNotificationBg = (type, isRead) => {
        const baseClasses = isRead ? 'bg-gray-50' : 'bg-white';
        const borderClasses = {
            'success': 'border-l-4 border-green-500',
            'warning': 'border-l-4 border-yellow-500',
            'error': 'border-l-4 border-red-500',
            'info': 'border-l-4 border-blue-500'
        };
        return `${baseClasses} ${borderClasses[type] || borderClasses.info}`;
    };

    // Format relative time
    const formatRelativeTime = (date) => {
        const now = new Date();
        const notificationDate = new Date(date);
        const diffInMinutes = Math.floor((now - notificationDate) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays}d ago`;
        
        return notificationDate.toLocaleDateString();
    };

    // Mark notification as read
    const markAsRead = (notificationId) => {
        router.put(`/notifications/${notificationId}/read`);
    };

    // Handle action click
    const handleActionClick = (notification) => {
        if (notification.action_url) {
            if (!notification.read_at) {
                markAsRead(notification.id);
            }
            router.visit(notification.action_url);
        }
    };

    return (
        <MainLayout>
            <Head title="Notifications" />
            
            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                                    <Bell className="w-8 h-8 mr-3 text-blue-600" />
                                    Notifications
                                </h1>
                                <p className="mt-2 text-gray-600">
                                    Stay updated with system alerts, reports, and important updates
                                </p>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <Bell className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-red-100 rounded-lg">
                                        <Eye className="w-6 h-6 text-red-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Unread</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.unread}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <Clock className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Today</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                                <div className="flex items-center">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <Archive className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">This Week</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.this_week}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filters and Search */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            {/* Filter Buttons */}
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { key: 'all', label: 'All', count: stats.total },
                                    { key: 'unread', label: 'Unread', count: stats.unread },
                                    { key: 'success', label: 'Success', count: notifications.filter(n => n.type === 'success').length },
                                    { key: 'warning', label: 'Warning', count: notifications.filter(n => n.type === 'warning').length },
                                    { key: 'error', label: 'Error', count: notifications.filter(n => n.type === 'error').length },
                                    { key: 'info', label: 'Info', count: notifications.filter(n => n.type === 'info').length }
                                ].map(filter => (
                                    <button
                                        key={filter.key}
                                        onClick={() => setSelectedFilter(filter.key)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            selectedFilter === filter.key
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {filter.label} ({filter.count})
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search notifications..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="space-y-4">
                        {filteredNotifications.length > 0 ? (
                            filteredNotifications.map(notification => (
                                <div
                                    key={notification.id}
                                    className={`${getNotificationBg(notification.type, notification.read_at)} rounded-lg shadow-sm border border-gray-200 p-6 transition-all hover:shadow-md`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start space-x-4 flex-1">
                                            {/* Icon */}
                                            <div className="flex-shrink-0 mt-1">
                                                {getNotificationIcon(notification.type)}
                                            </div>
                                            
                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <h3 className={`text-lg font-semibold ${notification.read_at ? 'text-gray-700' : 'text-gray-900'}`}>
                                                        {notification.title}
                                                        {!notification.read_at && (
                                                            <span className="ml-2 inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                                                        )}
                                                    </h3>
                                                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                                                        <Clock className="w-4 h-4" />
                                                        <span>{formatRelativeTime(notification.created_at)}</span>
                                                    </div>
                                                </div>
                                                
                                                <p className={`mt-2 ${notification.read_at ? 'text-gray-600' : 'text-gray-800'}`}>
                                                    {notification.message}
                                                </p>
                                                
                                                {/* Actions */}
                                                <div className="mt-4 flex items-center space-x-4">
                                                    {notification.action_url && notification.action_text && (
                                                        <button
                                                            onClick={() => handleActionClick(notification)}
                                                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                                        >
                                                            {notification.action_text}
                                                            <ExternalLink className="ml-2 w-4 h-4" />
                                                        </button>
                                                    )}
                                                    
                                                    {!notification.read_at && (
                                                        <button
                                                            onClick={() => markAsRead(notification.id)}
                                                            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                                        >
                                                            <Check className="w-4 h-4 mr-2" />
                                                            Mark as Read
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12">
                                <Bell className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No notifications found</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    {searchQuery ? 'Try adjusting your search terms.' : 'You\'re all caught up!'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
