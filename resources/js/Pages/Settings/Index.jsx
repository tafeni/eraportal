import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Settings as SettingsIcon, Building2, Receipt, ArrowRight, Plus, List, Info } from 'lucide-react';

// Layouts
import MainLayout from '@/Layouts/MainLayout';

export default function Settings({ flash }) {
  return (
    <MainLayout>
      <Head title="System Settings" />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <div className="p-2 bg-blue-600 rounded-lg">
                <SettingsIcon className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
            </div>
            <p className="text-gray-600 text-lg">
              Configure system-wide parameters and administrative settings
            </p>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Codes Management Card */}
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 px-8 py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">Revenue Codes</h2>
                    <p className="text-green-100 mt-1">Manage revenue identification codes</p>
                  </div>
                  <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <Receipt className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="p-8">
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Create and manage multiple revenue codes used for tax calculation and reporting purposes.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href={route('revenue-codes.index')}
                      className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                    >
                      <List className="h-4 w-4 mr-2" />
                      View All Revenue Codes
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                    
                    <Link
                      href={route('revenue-codes.create')}
                      className="inline-flex items-center px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 text-sm font-medium rounded-lg transition-colors duration-200"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add New Revenue Code
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Agency Codes Management Card */}
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 px-8 py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">Agency Codes</h2>
                    <p className="text-purple-100 mt-1">Manage government agency codes</p>
                  </div>
                  <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="p-8">
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Create and manage multiple agency codes that identify responsible government departments.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href={route('agency-codes.index')}
                      className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                    >
                      <List className="h-4 w-4 mr-2" />
                      View All Agency Codes
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                    
                    <Link
                      href={route('agency-codes.create')}
                      className="inline-flex items-center px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-700 text-sm font-medium rounded-lg transition-colors duration-200"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add New Agency Code
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Information Card */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Info className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-blue-900 mb-1">Configuration Guidelines</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>• Revenue codes are used for tax calculation and reporting purposes</p>
                  <p>• Agency codes identify the responsible government department</p>
                  <p>• Both codes should follow your organization's coding standards</p>
                  <p>• You can create multiple codes and activate/deactivate them as needed</p>
                  <p>• Changes take effect immediately across all system modules</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
