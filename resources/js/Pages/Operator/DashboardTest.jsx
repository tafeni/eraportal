import React from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function DashboardTest({ auth, operator, stats }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Test Operator Dashboard
                </h2>
            }
        >
            <Head title="Test Dashboard" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <h3 className="text-lg font-semibold mb-4">Dashboard Test</h3>
                            
                            {operator && (
                                <div className="mb-4">
                                    <h4 className="font-medium">Operator Info:</h4>
                                    <p>Name: {operator.name}</p>
                                    <p>License: {operator.license_number}</p>
                                    <p>Status: {operator.status}</p>
                                </div>
                            )}
                            
                            {stats && (
                                <div className="mb-4">
                                    <h4 className="font-medium">Stats:</h4>
                                    <p>Total Transactions: {stats.totalTransactions}</p>
                                    <p>Total Winnings: {stats.totalWinnings}</p>
                                </div>
                            )}
                            
                            <p className="text-green-600">✅ Dashboard is working!</p>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
