import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/Components/ui/card';
import { User, Mail, Lock, Eye, EyeOff, Building, Phone, MapPin, FileText, Badge, Save, ArrowLeft, UserCog, CheckCircle, UserCircle } from 'lucide-react';

export default function Edit({ title, user, operatorData }) {
  const { data, setData, put, processing, errors, reset } = useForm({
    name: user.name || '',
    email: user.email || '',
    password: '',
    password_confirmation: '',
    role: user.role || 'user',
    active: user.active,
    // Operator fields
    company_name: operatorData ? operatorData.name : '',
    license_number: operatorData ? operatorData.license_number : '',
    company_email: operatorData ? operatorData.email : '',
    contact_person: operatorData ? operatorData.contact_person : '',
    phone: operatorData ? operatorData.phone : '',
    address: operatorData ? operatorData.address : '',
  });

  const [showOperatorFields, setShowOperatorFields] = useState(user.role === 'operator');
  const [wasOperator, setWasOperator] = useState(user.role === 'operator');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  useEffect(() => {
    setShowOperatorFields(data.role === 'operator');
  }, [data.role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    put(route('users.update', user.id), {
      onSuccess: () => {
        reset('password', 'password_confirmation');
      },
    });
  };

  return (
    <MainLayout title={title}>
      <Head title={title || "Edit User"} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Header */}
          <div className="bg-gradient-to-r from-slate-700 to-slate-900 rounded-lg shadow-lg mb-6 overflow-hidden">
            <div className="px-6 py-8 flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-white/10 p-3 rounded-lg">
                  <UserCog size={32} className="text-white" />
                </div>
                <div className="ml-4">
                  <h1 className="text-2xl font-bold text-white">Edit User: {user.name}</h1>
                  <p className="text-slate-300 mt-1">Update user information and permissions</p>
                </div>
              </div>
              <Link
                href={route('users.index')}
                className="flex items-center px-4 py-2 bg-white/10 hover:bg-white/20 rounded-md text-sm font-medium text-white transition-colors"
              >
                <ArrowLeft size={16} className="mr-2" />
                Back to Users
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Account Information Card */}
              <Card className="shadow-md">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100 border-b">
                  <div className="flex items-center">
                    <UserCog size={20} className="text-slate-700 mr-2" />
                    <CardTitle>User Account Information</CardTitle>
                  </div>
                  <CardDescription>Basic user account details and authentication</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    {/* Name */}
                    <div className="sm:col-span-3">
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User size={16} className="text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="name"
                          id="name"
                          value={data.name}
                          onChange={(e) => setData('name', e.target.value)}
                          className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                    </div>

                    {/* Email */}
                    <div className="sm:col-span-3">
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail size={16} className="text-gray-400" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          id="email"
                          value={data.email}
                          onChange={(e) => setData('email', e.target.value)}
                          className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        />
                      </div>
                      {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                    </div>

                    {/* Password */}
                    <div className="sm:col-span-3">
                      <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                        Password
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock size={16} className="text-gray-400" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          id="password"
                          value={data.password}
                          onChange={(e) => setData('password', e.target.value)}
                          className="pl-10 pr-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                          placeholder="Leave blank to keep current password"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                    </div>

                    {/* Password Confirmation */}
                    <div className="sm:col-span-3">
                      <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">
                        Confirm Password
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock size={16} className="text-gray-400" />
                        </div>
                        <input
                          type={showPasswordConfirmation ? 'text' : 'password'}
                          name="password_confirmation"
                          id="password_confirmation"
                          value={data.password_confirmation}
                          onChange={(e) => setData('password_confirmation', e.target.value)}
                          className="pl-10 pr-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                          placeholder="Leave blank to keep current password"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <button
                            type="button"
                            onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                            className="text-gray-400 hover:text-gray-500 focus:outline-none"
                          >
                            {showPasswordConfirmation ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      {errors.password_confirmation && <div className="text-red-500 text-xs mt-1">{errors.password_confirmation}</div>}
                    </div>

                    {/* Role */}
                    <div className="sm:col-span-3">
                      <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                        Role
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <UserCircle size={16} className="text-gray-400" />
                        </div>
                        <select
                          id="role"
                          name="role"
                          value={data.role}
                          onChange={(e) => {
                            setData('role', e.target.value);
                            setShowOperatorFields(e.target.value === 'operator');
                          }}
                          className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                        >
                          <option value="admin">Admin</option>
                          <option value="operator">Operator</option>
                        </select>
                      </div>
                      {errors.role && <div className="text-red-500 text-xs mt-1">{errors.role}</div>}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Operator Information Card - Only shown when role is operator */}
              {showOperatorFields && (
                <div className="w-full">
                  <Card className="mb-6 shadow-md">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b">
                      <div className="flex items-center">
                        <Building size={20} className="text-blue-700 mr-2" />
                        <CardTitle>Operator Information</CardTitle>
                      </div>
                      <CardDescription>
                        {wasOperator && data.role === 'operator' && operatorData ? (
                          <div className="flex items-center text-blue-600">
                            <CheckCircle size={16} className="mr-1" />
                            Editing existing operator: {operatorData.name}
                          </div>
                        ) : (
                          <div className="flex items-center text-green-600">
                            <Badge size={16} className="mr-1" />
                            Creating new operator record
                          </div>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                        {/* Company Name */}
                        <div className="sm:col-span-6">
                          <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                            Company Name
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Building size={16} className="text-gray-400" />
                            </div>
                            <input
                              type="text"
                              name="company_name"
                              id="company_name"
                              value={data.company_name}
                              onChange={(e) => setData('company_name', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                            />
                          </div>
                          {errors.company_name && <div className="text-red-500 text-xs mt-1">{errors.company_name}</div>}
                        </div>

                        {/* License Number */}
                        <div className="sm:col-span-3">
                          <label htmlFor="license_number" className="block text-sm font-medium text-gray-700">
                            License Number
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Badge size={16} className="text-gray-400" />
                            </div>
                            <input
                              type="text"
                              name="license_number"
                              id="license_number"
                              value={data.license_number}
                              onChange={(e) => setData('license_number', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                            />
                          </div>
                          {errors.license_number && <div className="text-red-500 text-xs mt-1">{errors.license_number}</div>}
                        </div>

                        {/* Company Email */}
                        <div className="sm:col-span-3">
                          <label htmlFor="company_email" className="block text-sm font-medium text-gray-700">
                            Company Email
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Mail size={16} className="text-gray-400" />
                            </div>
                            <input
                              type="email"
                              name="company_email"
                              id="company_email"
                              value={data.company_email}
                              onChange={(e) => setData('company_email', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                            />
                          </div>
                          {errors.company_email && <div className="text-red-500 text-xs mt-1">{errors.company_email}</div>}
                        </div>

                        {/* Contact Person */}
                        <div className="sm:col-span-3">
                          <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700">
                            Contact Person
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <User size={16} className="text-gray-400" />
                            </div>
                            <input
                              type="text"
                              name="contact_person"
                              id="contact_person"
                              value={data.contact_person}
                              onChange={(e) => setData('contact_person', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                            />
                          </div>
                          {errors.contact_person && <div className="text-red-500 text-xs mt-1">{errors.contact_person}</div>}
                        </div>

                        {/* Phone */}
                        <div className="sm:col-span-3">
                          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                            Phone Number
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Phone size={16} className="text-gray-400" />
                            </div>
                            <input
                              type="text"
                              name="phone"
                              id="phone"
                              value={data.phone}
                              onChange={(e) => setData('phone', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 h-10"
                            />
                          </div>
                          {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
                        </div>

                        {/* Address */}
                        <div className="sm:col-span-6">
                          <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                            Address
                          </label>
                          <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                              <MapPin size={16} className="text-gray-400" />
                            </div>
                            <textarea
                              name="address"
                              id="address"
                              rows={3}
                              value={data.address}
                              onChange={(e) => setData('address', e.target.value)}
                              className="pl-10 shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3"
                            />
                          </div>
                          {errors.address && <div className="text-red-500 text-xs mt-1">{errors.address}</div>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              <div className="pt-5">
                <div className="flex justify-end">
                  <Card className="shadow-md">
                    <CardContent className="py-4">
                      <div className="flex justify-end">
                        <Link
                          href={route('users.index')}
                          className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          <ArrowLeft size={16} className="mr-2" />
                          Cancel
                        </Link>
                        <button
                          type="submit"
                          disabled={processing}
                          className="ml-3 inline-flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          <Save size={16} className="mr-2" />
                          {processing ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
