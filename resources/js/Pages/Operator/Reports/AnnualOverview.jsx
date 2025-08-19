import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, FileText, BarChart, Download } from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export default function AnnualOverview({ auth, operator, annualStats, chartData, currentYear }) {
  // Prepare chart data for monthly breakdown
  const transactionChartData = {
    labels: chartData.months,
    datasets: [
      {
        label: 'Transactions',
        data: chartData.transactions,
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        tension: 0.4,
      },
    ],
  };

  const revenueChartData = {
    labels: chartData.months,
    datasets: [
      {
        label: 'Winnings (₦)',
        data: chartData.winnings,
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 2,
        tension: 0.4,
      },
      {
        label: 'Tax Collected (₦)',
        data: chartData.tax,
        backgroundColor: 'rgba(139, 92, 246, 0.5)',
        borderColor: 'rgb(139, 92, 246)',
        borderWidth: 2,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `${currentYear} Performance Overview`,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getGrowthIcon = (rate) => {
    if (rate > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (rate < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <BarChart className="h-4 w-4 text-gray-500" />;
  };

  const getGrowthColor = (rate) => {
    if (rate > 0) return 'text-green-600';
    if (rate < 0) return 'text-red-600';
    return 'text-gray-600';
  };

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
              Annual Overview - {currentYear}
            </h2>
          </div>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      }
    >
      <Head title={`Annual Overview - ${currentYear}`} />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-blue-600 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  Total Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{annualStats.total_transactions.toLocaleString()}</div>
                <div className={`flex items-center mt-1 ${getGrowthColor(annualStats.growth_rate)}`}>
                  {getGrowthIcon(annualStats.growth_rate)}
                  <span className="text-xs ml-1">
                    {annualStats.growth_rate > 0 ? '+' : ''}{annualStats.growth_rate}% vs last year
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-green-600 flex items-center">
                  <NairaIcon className="h-4 w-4 mr-2" />
                  Total Winnings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦{annualStats.total_winnings.toLocaleString()}</div>
                <p className="text-xs text-green-600 mt-1">Year-to-date winnings</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-purple-600 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Tax Collected
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦{annualStats.total_tax_collected.toLocaleString()}</div>
                <p className="text-xs text-purple-600 mt-1">Total tax amount</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-amber-600 flex items-center">
                  <BarChart className="h-4 w-4 mr-2" />
                  Avg Transaction
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦{Math.round(annualStats.average_transaction_value).toLocaleString()}</div>
                <p className="text-xs text-amber-600 mt-1">Average winning amount</p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-blue-500" />
                  Peak Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{annualStats.peak_month || 'N/A'}</div>
                <p className="text-sm text-gray-600">Highest transaction month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-green-500" />
                  Bills Generated
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">{annualStats.tax_bills_generated}</div>
                <p className="text-sm text-gray-600">Total tax bills created</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-purple-500" />
                  Payment Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">
                  {annualStats.tax_bills_generated > 0 
                    ? Math.round((annualStats.tax_bills_paid / annualStats.tax_bills_generated) * 100)
                    : 0}%
                </div>
                <p className="text-sm text-gray-600">
                  {annualStats.tax_bills_paid} of {annualStats.tax_bills_generated} bills paid
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Transaction Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Transaction Trend</CardTitle>
              <CardDescription>
                Transaction count throughout {currentYear}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <Line data={transactionChartData} options={chartOptions} />
              </div>
            </CardContent>
          </Card>

          {/* Revenue Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Analysis</CardTitle>
              <CardDescription>
                Monthly breakdown of winnings and tax collection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <Bar data={revenueChartData} options={chartOptions} />
              </div>
            </CardContent>
          </Card>

          {/* Detailed Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Annual Statistics</CardTitle>
              <CardDescription>
                Comprehensive breakdown of {currentYear} performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Transaction Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Transactions:</span>
                      <span className="font-medium">{annualStats.total_transactions.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average per Month:</span>
                      <span className="font-medium">
                        {Math.round(annualStats.total_transactions / 12).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Peak Month:</span>
                      <span className="font-medium">{annualStats.peak_month || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Growth Rate:</span>
                      <span className={`font-medium ${getGrowthColor(annualStats.growth_rate)}`}>
                        {annualStats.growth_rate > 0 ? '+' : ''}{annualStats.growth_rate}%
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Financial Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Winnings:</span>
                      <span className="font-medium">₦{annualStats.total_winnings.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax Collected:</span>
                      <span className="font-medium">₦{annualStats.total_tax_collected.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Transaction:</span>
                      <span className="font-medium">₦{Math.round(annualStats.average_transaction_value).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax Rate:</span>
                      <span className="font-medium">
                        {annualStats.total_winnings > 0 
                          ? ((annualStats.total_tax_collected / annualStats.total_winnings) * 100).toFixed(2)
                          : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-medium mb-3">Compliance Metrics</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="font-medium">Bills Generated</div>
                    <div className="text-lg font-bold text-blue-600">{annualStats.tax_bills_generated}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="font-medium">Bills Paid</div>
                    <div className="text-lg font-bold text-green-600">{annualStats.tax_bills_paid}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="font-medium">Payment Rate</div>
                    <div className="text-lg font-bold text-purple-600">
                      {annualStats.tax_bills_generated > 0 
                        ? Math.round((annualStats.tax_bills_paid / annualStats.tax_bills_generated) * 100)
                        : 0}%
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
