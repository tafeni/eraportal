import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/Components/ui/card';
import { User, Mail, Shield, Calendar, Building, Phone, MapPin, Badge, Edit, ArrowLeft, UserCog, CheckCircle, Clock } from 'lucide-react';

export default function Show({ title, user, operatorData }) {
  return (
    <AuthenticatedLayout title={title}>
      <Head title={title || "User Details"} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          {/* Hero Header */}
          <div className="bg-gradient-to-r from-slate-700 to-slate-900 overflow-hidden shadow-xl sm:rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">{user.name}</h2>
                <p className="text-slate-300">
                  {user.email} Â· <span className="capitalize">{user.role}</span>
                </p>
              </div>
              <div className="flex items-center">
                <Link
                  href={route('users.index')}
                  className="flex items-center text-white hover:text-slate-300 transition"
                >
                  <ArrowLeft size={16} className="mr-1" />
                  Back to Users
                </Link>
                <UserCog size={40} className="text-white ml-4" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* User Information Card */}
            <Card className="shadow-md">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <UserCog size={20} className="text-slate-700 mr-2" />
                    <CardTitle>User Information</CardTitle>
                  </div>
                  <Link
                    href={route('users.edit', user.id)}
                    className="flex items-center px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-700 text-white rounded-md hover:from-primary-600 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition"
                  >
                    <Edit size={16} className="mr-2" />
                    Edit User
                  </Link>
                </div>
                <CardDescription>Personal details and account information</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-6">
                  {/* Name */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-md bg-slate-100 text-slate-600">
                        <User size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Full Name</h4>
                      <p className="mt-1 text-sm text-gray-900">{user.name}</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-md bg-slate-100 text-slate-600">
                        <Mail size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Email Address</h4>
                      <p className="mt-1 text-sm text-gray-900">{user.email}</p>
                    </div>
                  </div>

                  {/* Role */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-md bg-slate-100 text-slate-600">
                        <Shield size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Role</h4>
                      <p className="mt-1 text-sm text-gray-900 capitalize">{user.role}</p>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-md bg-slate-100 text-slate-600">
                        <CheckCircle size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Status</h4>
                      <div className="mt-1">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {user.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Created At */}
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-10 w-10 rounded-md bg-slate-100 text-slate-600">
                        <Clock size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-sm font-medium text-gray-500">Created At</h4>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(user.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Operator Information Card - Only shown when user is an operator */}
            {user.role === 'operator' && operatorData && (
              <Card className="shadow-md">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b">
                  <div className="flex items-center">
                    <Building size={20} className="text-blue-700 mr-2" />
                    <CardTitle>Operator Information</CardTitle>
                  </div>
                  <CardDescription>Company and business details</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    {/* Company Name */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                          <Building size={20} />
                        </div>
                      </div>
                      <div className="ml-4">
                        <h4 className="text-sm font-medium text-gray-500">Company Name</h4>
                        <p className="mt-1 text-sm text-gray-900">{operatorData.name}</p>
                      </div>
                    </div>

                    {/* License Number */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                          <Badge size={20} />
                        </div>
                      </div>
                      <div className="ml-4">
                        <h4 className="text-sm font-medium text-gray-500">License Number</h4>
                        <p className="mt-1 text-sm text-gray-900">{operatorData.rc_number}</p>
                      </div>
                    </div>

                    {/* Company Email */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                          <Mail size={20} />
                        </div>
                      </div>
                      <div className="ml-4">
                        <h4 className="text-sm font-medium text-gray-500">Company Email</h4>
                        <p className="mt-1 text-sm text-gray-900">{operatorData.email}</p>
                      </div>
                    </div>

                    {/* Contact Person */}
                    {operatorData.contact_person && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                            <User size={20} />
                          </div>
                        </div>
                        <div className="ml-4">
                          <h4 className="text-sm font-medium text-gray-500">Contact Person</h4>
                          <p className="mt-1 text-sm text-gray-900">{operatorData.contact_person}</p>
                        </div>
                      </div>
                    )}

                    {/* Phone */}
                    {operatorData.phone && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                            <Phone size={20} />
                          </div>
                        </div>
                        <div className="ml-4">
                          <h4 className="text-sm font-medium text-gray-500">Phone Number</h4>
                          <p className="mt-1 text-sm text-gray-900">{operatorData.phone}</p>
                        </div>
                      </div>
                    )}

                    {/* Address */}
                    {operatorData.address && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-50 text-blue-600">
                            <MapPin size={20} />
                          </div>
                        </div>
                        <div className="ml-4">
                          <h4 className="text-sm font-medium text-gray-500">Address</h4>
                          <p className="mt-1 text-sm text-gray-900 whitespace-pre-line">{operatorData.address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
