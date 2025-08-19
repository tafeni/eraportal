import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { ArrowLeft, CheckCircle, AlertCircle, XCircle, TrendingUp, FileText, Clock } from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend);

export default function TaxCompliance({ auth, operator, complianceData, recentActivities }) {
  // Prepare compliance chart data
  const complianceChartData = {
    labels: ['Billed Transactions', 'Unbilled Transactions'],
    datasets: [
      {
        data: [complianceData.billed_transactions, complianceData.unbilled_transactions],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',
          'rgba(239, 68, 68, 0.7)',
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(239, 68, 68)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const billsChartData = {
    labels: ['Paid Bills', 'Pending Bills', 'Overdue Bills'],
    datasets: [
      {
        data: [complianceData.paid_bills, complianceData.pending_bills, complianceData.overdue_bills],
        backgroundColor: [
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(239, 68, 68, 0.7)',
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  const getComplianceStatus = (percentage) => {
    if (percentage >= 90) return { status: 'Excellent', color: 'bg-green-500', icon: CheckCircle };
    if (percentage >= 70) return { status: 'Good', color: 'bg-blue-500', icon: TrendingUp };
    if (percentage >= 50) return { status: 'Fair', color: 'bg-yellow-500', icon: AlertCircle };
    return { status: 'Poor', color: 'bg-red-500', icon: XCircle };
  };

  const billingCompliance = getComplianceStatus(complianceData.billing_compliance);
  const paymentCompliance = getComplianceStatus(complianceData.payment_compliance);
  const whtCompliance = getComplianceStatus(complianceData.wht_compliance);

  return (
    <AuthenticatedLayout
      user={auth.user}
      header={
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={route('operator.reports.index')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Reports
              </Link>
            </Button>
            <h2 className="font-semibold text-xl text-gray-800 leading-tight">
              Tax Compliance Report
            </h2>
          </div>
        </div>
      }
    >
      <Head title="Tax Compliance Report" />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
          {/* Compliance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-blue-600 flex items-center">
                  <billingCompliance.icon className="h-4 w-4 mr-2" />
                  Billing Compliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{complianceData.billing_compliance}%</div>
                  <Badge className={`${billingCompliance.color} text-white`}>
                    {billingCompliance.status}
                  </Badge>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  {complianceData.billed_transactions} of {complianceData.total_transactions} transactions billed
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-green-600 flex items-center">
                  <paymentCompliance.icon className="h-4 w-4 mr-2" />
                  Payment Compliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{complianceData.payment_compliance}%</div>
                  <Badge className={`${paymentCompliance.color} text-white`}>
                    {paymentCompliance.status}
                  </Badge>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  {complianceData.paid_bills} of {complianceData.total_tax_bills} bills paid
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-purple-600 flex items-center">
                  <whtCompliance.icon className="h-4 w-4 mr-2" />
                  WHT Compliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">{complianceData.wht_compliance}%</div>
                  <Badge className={`${whtCompliance.color} text-white`}>
                    {whtCompliance.status}
                  </Badge>
                </div>
                <p className="text-xs text-purple-600 mt-1">
                  {complianceData.wht_submitted} of {complianceData.billed_transactions} submitted
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  Total Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{complianceData.total_transactions.toLocaleString()}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-amber-600 flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending Bills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-amber-600">{complianceData.pending_bills}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-red-600 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Overdue Bills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-red-600">{complianceData.overdue_bills}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-blue-600 flex items-center">
                  <NairaIcon className="h-4 w-4 mr-2" />
                  WHT Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-blue-600">{complianceData.wht_pending}</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaction Billing Status</CardTitle>
                <CardDescription>Distribution of billed vs unbilled transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Pie data={complianceChartData} options={chartOptions} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tax Bills Status</CardTitle>
                <CardDescription>Status breakdown of all tax bills</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <Pie data={billsChartData} options={chartOptions} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Compliance Activities</CardTitle>
              <CardDescription>Latest tax compliance actions and submissions</CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        {activity.type === 'bill_paid' ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <FileText className="h-5 w-5 text-blue-500" />
                        )}
                        <div>
                          <p className="text-sm font-medium">{activity.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(activity.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm font-medium">
                        ₦{activity.amount ? activity.amount.toLocaleString() : '0'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No recent compliance activities found.</p>
              )}
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle>Compliance Action Items</CardTitle>
              <CardDescription>Recommended actions to improve compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complianceData.unbilled_transactions > 0 && (
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <span className="text-sm">
                        {complianceData.unbilled_transactions} transactions need to be billed
                      </span>
                    </div>
                    <Button size="sm" asChild>
                      <Link href={route('operator.transactions.index')}>
                        View Transactions
                      </Link>
                    </Button>
                  </div>
                )}
                
                {complianceData.pending_bills > 0 && (
                  <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-yellow-500" />
                      <span className="text-sm">
                        {complianceData.pending_bills} tax bills are pending payment
                      </span>
                    </div>
                    <Button size="sm" asChild>
                      <Link href={route('operator.tax-bills.index')}>
                        View Bills
                      </Link>
                    </Button>
                  </div>
                )}

                {complianceData.wht_pending > 0 && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-blue-500" />
                      <span className="text-sm">
                        {complianceData.wht_pending} transactions need WHT submission
                      </span>
                    </div>
                    <Button size="sm" asChild>
                      <Link href={route('operator.transactions.index', { status: 'billed' })}>
                        Submit WHT
                      </Link>
                    </Button>
                  </div>
                )}

                {complianceData.unbilled_transactions === 0 && 
                 complianceData.pending_bills === 0 && 
                 complianceData.wht_pending === 0 && (
                  <div className="flex items-center justify-center p-6 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-6 w-6 text-green-500" />
                      <span className="text-sm text-green-700 font-medium">
                        All compliance requirements are up to date!
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
