import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { User, Mail, Building, Calendar, Shield, Edit, Phone, MapPin, CreditCard, CheckCircle } from 'lucide-react';

export default function Show({ auth, user, operator }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-NG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            My Profile
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Manage your account information and settings
                        </p>
                    </div>
                    <Link href="/operator/profile/edit">
                        <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                            <Edit className="h-4 w-4" />
                            Edit Profile
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="My Profile" />

            <div className="py-8">
                <div className="max-w-6xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    
                    {/* Profile Header Card */}
                    <Card className="overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-8">
                            <div className="flex items-center space-x-6">
                                <div className="flex-shrink-0">
                                    <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                                        <span className="text-2xl font-bold text-white">
                                            {getInitials(user.name)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h1 className="text-3xl font-bold text-white truncate">
                                        {user.name}
                                    </h1>
                                    <p className="text-blue-100 text-lg">
                                        {operator?.CoyRemitterName || 'Operator Account'}
                                    </p>
                                    <div className="flex items-center mt-2 space-x-4">
                                        <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                                            <Shield className="h-3 w-3 mr-1" />
                                            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                        </Badge>
                                        {operator?.status === 'active' && (
                                            <Badge className="bg-green-500/20 text-green-100 border-green-400/30">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Active
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        
                        {/* Left Column - Personal Information */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Personal Information Card */}
                            <Card className="shadow-lg border-0 bg-white">
                                <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
                                    <CardTitle className="flex items-center gap-3 text-gray-800">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <User className="h-5 w-5 text-blue-600" />
                                        </div>
                                        Personal Information
                                    </CardTitle>
                                    <CardDescription className="text-gray-600">
                                        Your basic account details and contact information
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Full Name</label>
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-blue-50 rounded-lg">
                                                    <User className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">{user.name}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Email Address</label>
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-green-50 rounded-lg">
                                                    <Mail className="h-4 w-4 text-green-600" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Account Role</label>
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-purple-50 rounded-lg">
                                                    <Shield className="h-4 w-4 text-purple-600" />
                                                </div>
                                                <Badge variant="secondary" className="text-base px-3 py-1">
                                                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Member Since</label>
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-orange-50 rounded-lg">
                                                    <Calendar className="h-4 w-4 text-orange-600" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">{formatDate(user.created_at)}</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Operator Information Card */}
                            {operator && (
                                <Card className="shadow-lg border-0 bg-white">
                                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b">
                                        <CardTitle className="flex items-center gap-3 text-gray-800">
                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                <Building className="h-5 w-5 text-blue-600" />
                                            </div>
                                            Operator Information
                                        </CardTitle>
                                        <CardDescription className="text-gray-600">
                                            Your operator company details and license information
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Company Name</label>
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-blue-50 rounded-lg">
                                                        <Building className="h-4 w-4 text-blue-600" />
                                                    </div>
                                                    <p className="text-lg font-medium text-gray-900">{operator.CoyRemitterName}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">RC Number</label>
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-indigo-50 rounded-lg">
                                                        <CreditCard className="h-4 w-4 text-indigo-600" />
                                                    </div>
                                                    <p className="text-lg font-mono font-medium text-gray-900 bg-gray-50 px-3 py-1 rounded-md">
                                                        {operator.rc_number}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Company Email</label>
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-green-50 rounded-lg">
                                                        <Mail className="h-4 w-4 text-green-600" />
                                                    </div>
                                                    <p className="text-lg font-medium text-gray-900">{operator.email}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Phone Number</label>
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-yellow-50 rounded-lg">
                                                        <Phone className="h-4 w-4 text-yellow-600" />
                                                    </div>
                                                    <p className="text-lg font-medium text-gray-900">{operator.phone}</p>
                                                </div>
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Business Address</label>
                                                <div className="flex items-start space-x-3">
                                                    <div className="p-2 bg-red-50 rounded-lg mt-1">
                                                        <MapPin className="h-4 w-4 text-red-600" />
                                                    </div>
                                                    <p className="text-lg font-medium text-gray-900 leading-relaxed">{operator.address}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Account Status</label>
                                                <div className="flex items-center space-x-3">
                                                    <Badge 
                                                        className={`text-base px-4 py-2 ${
                                                            operator.status === 'active' 
                                                                ? 'bg-green-100 text-green-800 border-green-200' 
                                                                : 'bg-gray-100 text-gray-800 border-gray-200'
                                                        }`}
                                                    >
                                                        <CheckCircle className="h-4 w-4 mr-2" />
                                                        {operator.status.charAt(0).toUpperCase() + operator.status.slice(1)}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Registration Date</label>
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-purple-50 rounded-lg">
                                                        <Calendar className="h-4 w-4 text-purple-600" />
                                                    </div>
                                                    <p className="text-lg font-medium text-gray-900">{formatDate(operator.created_at)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Right Column - Security & Actions */}
                        <div className="space-y-6">
                            
                            {/* Security Card */}
                            <Card className="shadow-lg border-0 bg-white">
                                <CardHeader className="bg-gradient-to-r from-red-50 to-red-100 border-b">
                                    <CardTitle className="flex items-center gap-3 text-gray-800">
                                        <div className="p-2 bg-red-100 rounded-lg">
                                            <Shield className="h-5 w-5 text-red-600" />
                                        </div>
                                        Security
                                    </CardTitle>
                                    <CardDescription className="text-gray-600">
                                        Manage your account security settings
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                            <div>
                                                <h4 className="text-sm font-semibold text-gray-900">Password</h4>
                                                <p className="text-sm text-gray-500">Last updated: Hidden for security</p>
                                            </div>
                                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                        </div>
                                        <Link href="/operator/profile/edit" className="block">
                                            <Button variant="outline" className="w-full justify-center border-red-200 text-red-700 hover:bg-red-50">
                                                <Shield className="h-4 w-4 mr-2" />
                                                Change Password
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Quick Actions Card */}
                            <Card className="shadow-lg border-0 bg-white">
                                <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 border-b">
                                    <CardTitle className="flex items-center gap-3 text-gray-800">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <Edit className="h-5 w-5 text-green-600" />
                                        </div>
                                        Quick Actions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="space-y-3">
                                        <Link href="/operator/profile/edit" className="block">
                                            <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                                                <Edit className="h-4 w-4 mr-2" />
                                                Edit Profile
                                            </Button>
                                        </Link>
                                        <Link href="/operator/dashboard" className="block">
                                            <Button variant="outline" className="w-full justify-start">
                                                <Building className="h-4 w-4 mr-2" />
                                                Back to Dashboard
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Account Summary */}
                            <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-indigo-100">
                                <CardContent className="p-6">
                                    <div className="text-center">
                                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <User className="h-8 w-8 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Summary</h3>
                                        <p className="text-sm text-gray-600 mb-4">
                                            Your account is active and in good standing
                                        </p>
                                        <div className="grid grid-cols-2 gap-4 text-center">
                                            <div>
                                                <p className="text-2xl font-bold text-blue-600">
                                                    {Math.floor((new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24))}
                                                </p>
                                                <p className="text-xs text-gray-500">Days Active</p>
                                            </div>
                                            <div>
                                                <p className="text-2xl font-bold text-green-600">100%</p>
                                                <p className="text-xs text-gray-500">Compliance</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
