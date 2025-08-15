import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { 
  User, 
  Mail, 
  Lock, 
  Shield, 
  Check, 
  X, 
  Building, 
  Hash, 
  Phone, 
  MapPin, 
  ChevronLeft,
  AlertCircle,
  UserPlus
} from 'lucide-react';

export default function Create({ title }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'user',
    active: true,
    company_name: '',
    rc_number: '',
    company_email: '',
    contact_person: '',
    phone: '',
    address: '',
  });

  const [showOperatorFields, setShowOperatorFields] = useState(false);

  useEffect(() => {
    setShowOperatorFields(data.role === 'operator');
  }, [data.role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    post(route('users.store'), {
      onSuccess: () => {
        reset();
        // Show success message or redirect
      },
    });
  };

  return (
    <MainLayout title={title}>
      <Head title={title || "Create User"} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Card */}
          <div className="bg-white shadow-sm rounded-lg p-6 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                  <UserPlus className="mr-2 h-6 w-6 text-primary-600" />
                  Add New User
                </h1>
                <p className="text-gray-500 mt-1">Create a new user account with appropriate role and permissions</p>
              </div>
              <Link
                href={route('users.index')}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-150"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Users
              </Link>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-lg overflow-hidden">
            <form onSubmit={handleSubmit}>
              {/* User Account Information Section */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900 flex items-center">
                  <User className="h-5 w-5 mr-2 text-primary-600" />
                  User Account Information
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Basic information required for user authentication and access
                </p>
              </div>
              
              <div className="p-6 grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-6">
                {/* Name */}
                <div className="sm:col-span-3">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 flex items-center">
                    Full Name <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      className={`pl-10 block w-full rounded-md ${
                        errors.name 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                      placeholder="John Doe"
                    />
                  </div>
                  {errors.name && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.name}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="sm:col-span-3">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 flex items-center">
                    Email Address <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      className={`pl-10 block w-full rounded-md ${
                        errors.email 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                      placeholder="john@example.com"
                    />
                  </div>
                  {errors.email && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.email}
                    </div>
                  )}
                </div>

                {/* Password */}
                <div className="sm:col-span-3">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 flex items-center">
                    Password <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      id="password"
                      value={data.password}
                      onChange={(e) => setData('password', e.target.value)}
                      className={`pl-10 block w-full rounded-md ${
                        errors.password 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                      placeholder="••••••••"
                    />
                  </div>
                  {errors.password && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.password}
                    </div>
                  )}
                </div>

                {/* Password Confirmation */}
                <div className="sm:col-span-3">
                  <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 flex items-center">
                    Confirm Password <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      name="password_confirmation"
                      id="password_confirmation"
                      value={data.password_confirmation}
                      onChange={(e) => setData('password_confirmation', e.target.value)}
                      className={`pl-10 block w-full rounded-md ${
                        errors.password_confirmation 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                      placeholder="••••••••"
                    />
                  </div>
                  {errors.password_confirmation && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.password_confirmation}
                    </div>
                  )}
                </div>

                {/* Role */}
                <div className="sm:col-span-3">
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 flex items-center">
                    Role <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield className="h-4 w-4 text-gray-400" />
                    </div>
                    <select
                      id="role"
                      name="role"
                      value={data.role}
                      onChange={(e) => setData('role', e.target.value)}
                      className={`pl-10 block w-full rounded-md ${
                        errors.role 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="user">User</option>
                      <option value="operator">Operator</option>
                    </select>
                  </div>
                  {errors.role && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.role}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="sm:col-span-3">
                  <label htmlFor="active" className="block text-sm font-medium text-gray-700 flex items-center">
                    Status <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {data.active ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                    <select
                      id="active"
                      name="active"
                      value={data.active}
                      onChange={(e) => setData('active', e.target.value === 'true')}
                      className={`pl-10 block w-full rounded-md ${
                        errors.active 
                          ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                      } sm:text-sm`}
                    >
                      <option value={true}>Active</option>
                      <option value={false}>Inactive</option>
                    </select>
                  </div>
                  {errors.active && (
                    <div className="mt-1 flex items-center text-red-600 text-xs">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {errors.active}
                    </div>
                  )}
                </div>
              </div>

              {/* Operator Fields - Only shown when role is operator */}
              {showOperatorFields && (
                <>
                  <div className="p-6 border-t border-b border-gray-200 bg-gray-50">
                    <h2 className="text-lg font-medium text-gray-900 flex items-center">
                      <Building className="h-5 w-5 mr-2 text-primary-600" />
                      Operator Information
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Additional information required for operator accounts
                    </p>
                  </div>
                  
                  <div className="p-6 grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-6">
                    {/* Company Name */}
                    <div className="sm:col-span-3">
                      <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 flex items-center">
                        Company Name <span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Building className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="company_name"
                          id="company_name"
                          value={data.company_name}
                          onChange={(e) => setData('company_name', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.company_name 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="Company Name"
                        />
                      </div>
                      {errors.company_name && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.company_name}
                        </div>
                      )}
                    </div>

                    {/* RC Number */}
                    <div className="sm:col-span-3">
                      <label htmlFor="rc_number" className="block text-sm font-medium text-gray-700 flex items-center">
                        RC Number <span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Hash className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="rc_number"
                          id="rc_number"
                          value={data.rc_number}
                          onChange={(e) => setData('rc_number', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.rc_number 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="RC12345678"
                        />
                      </div>
                      {errors.rc_number && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.rc_number}
                        </div>
                      )}
                    </div>

                    {/* Company Email */}
                    <div className="sm:col-span-3">
                      <label htmlFor="company_email" className="block text-sm font-medium text-gray-700 flex items-center">
                        Company Email <span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="email"
                          name="company_email"
                          id="company_email"
                          value={data.company_email}
                          onChange={(e) => setData('company_email', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.company_email 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="info@company.com"
                        />
                      </div>
                      {errors.company_email && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.company_email}
                        </div>
                      )}
                    </div>

                    {/* Contact Person */}
                    <div className="sm:col-span-3">
                      <label htmlFor="contact_person" className="block text-sm font-medium text-gray-700">
                        Contact Person
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="contact_person"
                          id="contact_person"
                          value={data.contact_person}
                          onChange={(e) => setData('contact_person', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.contact_person 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="Contact Person Name"
                        />
                      </div>
                      {errors.contact_person && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.contact_person}
                        </div>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="sm:col-span-3">
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                        Phone Number
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          name="phone"
                          id="phone"
                          value={data.phone}
                          onChange={(e) => setData('phone', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.phone 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="+234 123 456 7890"
                        />
                      </div>
                      {errors.phone && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.phone}
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div className="sm:col-span-6">
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                        Address
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                          <MapPin className="h-4 w-4 text-gray-400" />
                        </div>
                        <textarea
                          name="address"
                          id="address"
                          rows={3}
                          value={data.address}
                          onChange={(e) => setData('address', e.target.value)}
                          className={`pl-10 block w-full rounded-md ${
                            errors.address 
                              ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                          } sm:text-sm`}
                          placeholder="Company Address"
                        />
                      </div>
                      {errors.address && (
                        <div className="mt-1 flex items-center text-red-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {errors.address}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-end">
                <div className="flex items-center text-sm text-gray-500 mr-auto">
                  <span className="text-red-500 mr-1">*</span> Required fields
                </div>
                <Link
                  href={route('users.index')}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-150"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={processing}
                  className="ml-3 inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all duration-200"
                >
                  {processing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Create User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
