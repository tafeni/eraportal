import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { 
    HelpCircle, 
    MessageSquare, 
    BookOpen, 
    Phone, 
    Activity, 
    Ticket, 
    Clock, 
    CheckCircle, 
    AlertCircle,
    ChevronDown,
    ChevronUp,
    Search,
    Filter,
    Plus,
    ExternalLink,
    Mail,
    MessageCircle,
    FileText,
    Zap
} from 'lucide-react';

export default function SupportIndex({ 
    auth, 
    operator, 
    recentTickets = [], 
    supportStats = {}, 
    faqs = [], 
    quickActions = [] 
}) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [expandedFaq, setExpandedFaq] = useState(null);

    // Filter FAQs based on search term and category
    const filteredFaqs = faqs.filter(faq => {
        const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || faq.category.toLowerCase() === selectedCategory.toLowerCase();
        return matchesSearch && matchesCategory;
    });

    const faqCategories = ['all', ...new Set(faqs.map(faq => faq.category))];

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

    const getQuickActionIcon = (iconName) => {
        const iconMap = {
            'ticket': Ticket,
            'book-open': BookOpen,
            'phone': Phone,
            'activity': Activity,
            'message-circle': MessageCircle,
            'file-text': FileText,
            'zap': Zap
        };
        const IconComponent = iconMap[iconName] || HelpCircle;
        return <IconComponent className="h-6 w-6" />;
    };

    const getQuickActionColor = (color) => {
        const colorMap = {
            'blue': 'from-blue-500 to-blue-600',
            'green': 'from-green-500 to-green-600',
            'purple': 'from-purple-500 to-purple-600',
            'orange': 'from-orange-500 to-orange-600',
            'red': 'from-red-500 to-red-600',
            'indigo': 'from-indigo-500 to-indigo-600'
        };
        return colorMap[color] || 'from-gray-500 to-gray-600';
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            Support Center
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Get help, find answers, and manage your support tickets
                        </p>
                    </div>
                    <Link href={route('operator.support.tickets.create')}>
                        <Button className="bg-blue-600 hover:bg-blue-700">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Ticket
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Support Center" />

            <div className="py-6">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {/* Support Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-blue-600 flex items-center">
                                    <Ticket className="h-4 w-4 mr-2" />
                                    Total Tickets
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-blue-700">{supportStats.total_tickets || 0}</div>
                                <p className="text-xs text-blue-600 mt-1">All time</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-red-600 flex items-center">
                                    <AlertCircle className="h-4 w-4 mr-2" />
                                    Open Tickets
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-red-700">{supportStats.open_tickets || 0}</div>
                                <p className="text-xs text-red-600 mt-1">Needs attention</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-green-600 flex items-center">
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Resolved
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-700">{supportStats.resolved_tickets || 0}</div>
                                <p className="text-xs text-green-600 mt-1">Successfully resolved</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-purple-600 flex items-center">
                                    <Clock className="h-4 w-4 mr-2" />
                                    Avg Response
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-purple-700">{supportStats.avg_response_time || 'N/A'}</div>
                                <p className="text-xs text-purple-600 mt-1">Response time</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Zap className="h-5 w-5 mr-2" />
                                Quick Actions
                            </CardTitle>
                            <CardDescription>
                                Get help quickly with these common actions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {quickActions.map((action, index) => (
                                    <div key={index} className="group">
                                        <Link 
                                            href={action.route === '#' ? '#' : route(action.route)}
                                            className="block"
                                        >
                                            <div className={`p-4 rounded-lg bg-gradient-to-r ${getQuickActionColor(action.color)} text-white hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1`}>
                                                <div className="flex items-center justify-between mb-2">
                                                    {getQuickActionIcon(action.icon)}
                                                    <ExternalLink className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
                                                <p className="text-xs opacity-90">{action.description}</p>
                                            </div>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Recent Support Tickets */}
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <MessageSquare className="h-5 w-5 mr-2" />
                                        Recent Support Tickets
                                    </CardTitle>
                                    <CardDescription>
                                        Your latest support requests and their status
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {recentTickets.length > 0 ? (
                                        <div className="space-y-4">
                                            {recentTickets.map((ticket) => (
                                                <div key={ticket.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="flex items-center space-x-2 mb-2">
                                                                <span className="font-medium text-sm text-gray-900">
                                                                    #{ticket.ticket_number}
                                                                </span>
                                                                <Badge className={getStatusBadgeColor(ticket.status)}>
                                                                    {ticket.status.replace('_', ' ')}
                                                                </Badge>
                                                                <Badge className={getPriorityBadgeColor(ticket.priority)}>
                                                                    {ticket.priority}
                                                                </Badge>
                                                            </div>
                                                            <h4 className="font-medium text-gray-900 mb-1">
                                                                {ticket.subject}
                                                            </h4>
                                                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                                {ticket.description}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                Created {new Date(ticket.created_at).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <Link 
                                                            href={route('operator.support.tickets.show', ticket.id)}
                                                            className="ml-4"
                                                        >
                                                            <Button variant="outline" size="sm">
                                                                View
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </div>
                                            ))}
                                            <div className="text-center pt-4">
                                                <Link href={route('operator.support.index')}>
                                                    <Button variant="outline">
                                                        View All Tickets
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <Ticket className="mx-auto h-12 w-12 text-gray-300" />
                                            <p className="mt-2 text-sm text-gray-500">No support tickets yet</p>
                                            <Link href={route('operator.support.tickets.create')}>
                                                <Button className="mt-3">
                                                    Create Your First Ticket
                                                </Button>
                                            </Link>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Contact Information */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Phone className="h-5 w-5 mr-2" />
                                        Contact Support
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <Phone className="h-4 w-4 text-blue-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Phone Support</p>
                                            <p className="text-sm text-gray-600">+234 (0) 123 456 7890</p>
                                            <p className="text-xs text-gray-500">Mon-Fri, 8AM-6PM WAT</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                                <Mail className="h-4 w-4 text-green-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Email Support</p>
                                            <p className="text-sm text-gray-600">support@gtproportal.com</p>
                                            <p className="text-xs text-gray-500">Response within 24 hours</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                                                <MessageCircle className="h-4 w-4 text-purple-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Live Chat</p>
                                            <p className="text-sm text-gray-600">Available 24/7</p>
                                            <p className="text-xs text-gray-500">Instant responses</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Activity className="h-5 w-5 mr-2" />
                                        System Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">API Services</span>
                                            <div className="flex items-center space-x-2">
                                                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                                <span className="text-xs text-green-600">Operational</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Database</span>
                                            <div className="flex items-center space-x-2">
                                                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                                <span className="text-xs text-green-600">Operational</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Payment Gateway</span>
                                            <div className="flex items-center space-x-2">
                                                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                                <span className="text-xs text-green-600">Operational</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* FAQ Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <HelpCircle className="h-5 w-5 mr-2" />
                                Frequently Asked Questions
                            </CardTitle>
                            <CardDescription>
                                Find quick answers to common questions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* FAQ Search and Filter */}
                            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search FAQs..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <div className="relative">
                                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        className="pl-10 pr-8 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                                    >
                                        {faqCategories.map(category => (
                                            <option key={category} value={category}>
                                                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* FAQ List */}
                            <div className="space-y-3">
                                {filteredFaqs.map((faq, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg">
                                        <button
                                            onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                                            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                                        >
                                            <div className="flex items-center space-x-3">
                                                <Badge variant="outline" className="text-xs">
                                                    {faq.category}
                                                </Badge>
                                                <span className="font-medium text-gray-900">{faq.question}</span>
                                            </div>
                                            {expandedFaq === index ? (
                                                <ChevronUp className="h-4 w-4 text-gray-500" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-gray-500" />
                                            )}
                                        </button>
                                        {expandedFaq === index && (
                                            <div className="px-4 pb-3 text-sm text-gray-600 border-t border-gray-100">
                                                <div className="pt-3">
                                                    {faq.answer}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {filteredFaqs.length === 0 && (
                                <div className="text-center py-8">
                                    <HelpCircle className="mx-auto h-12 w-12 text-gray-300" />
                                    <p className="mt-2 text-sm text-gray-500">
                                        No FAQs found matching your search criteria
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
