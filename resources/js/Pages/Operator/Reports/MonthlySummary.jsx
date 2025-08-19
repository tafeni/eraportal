import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { ArrowLeft, Calendar, TrendingUp, TrendingDown, FileText, Users } from 'lucide-react';
import NairaIcon from '@/Components/NairaIcon';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function MonthlySummary({ auth, operator, monthlyStats, dailyData, currentMonth }) {
  // Prepare chart data for daily breakdown
  const chartData = {
    labels: dailyData.map(item => new Date(item.date).getDate()),
    datasets: [
      {
        label: 'Transactions',
        data: dailyData.map(item => item.count),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
      {
        label: 'Winnings (₦)',
        data: dailyData.map(item => item.winnings),
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
        yAxisID: 'y1',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Daily Activity - ${currentMonth}`,
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Day of Month',
        },
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Transactions',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Amount (₦)',
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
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
              Monthly Summary - {currentMonth}
            </h2>
          </div>
        </div>
      }
    >
      <Head title={`Monthly Summary - ${currentMonth}`} />

      <div className="py-12">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
          {/* Monthly Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-blue-600 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monthlyStats.transactions_count.toLocaleString()}</div>
                <p className="text-xs text-blue-600 mt-1">Total transactions this month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-green-600 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Total Winnings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦{monthlyStats.total_winnings.toLocaleString()}</div>
                <p className="text-xs text-green-600 mt-1">Winning amounts this month</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-purple-600 flex items-center">
                  <NairaIcon className="h-4 w-4 mr-2" />
                  Tax Collected
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₦{monthlyStats.total_tax.toLocaleString()}</div>
                <p className="text-xs text-purple-600 mt-1">Tax amount collected</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-amber-600 flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Bills Generated
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monthlyStats.bills_generated}</div>
                <p className="text-xs text-amber-600 mt-1">Tax bills created</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-emerald-600 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Bills Paid
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monthlyStats.bills_paid}</div>
                <p className="text-xs text-emerald-600 mt-1">Bills successfully paid</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-red-600 flex items-center">
                  <TrendingDown className="h-4 w-4 mr-2" />
                  Bills Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monthlyStats.bills_pending}</div>
                <p className="text-xs text-red-600 mt-1">Bills awaiting payment</p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Activity Breakdown</CardTitle>
              <CardDescription>
                Daily transaction count and winning amounts for {currentMonth}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </CardContent>
          </Card>

          {/* Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Performance Summary</CardTitle>
              <CardDescription>
                Key performance indicators for {currentMonth}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Metric</th>
                      <th className="text-right py-2">Value</th>
                      <th className="text-right py-2">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2">
                    <tr className="border-b">
                      <td className="py-2">Transaction Count</td>
                      <td className="text-right py-2">{monthlyStats.transactions_count.toLocaleString()}</td>
                      <td className="text-right py-2">-</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Total Winnings</td>
                      <td className="text-right py-2">₦{monthlyStats.total_winnings.toLocaleString()}</td>
                      <td className="text-right py-2">-</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Tax Collected</td>
                      <td className="text-right py-2">₦{monthlyStats.total_tax.toLocaleString()}</td>
                      <td className="text-right py-2">
                        {monthlyStats.total_winnings > 0 
                          ? ((monthlyStats.total_tax / monthlyStats.total_winnings) * 100).toFixed(2) 
                          : 0}%
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">Bills Payment Rate</td>
                      <td className="text-right py-2">
                        {monthlyStats.bills_paid} / {monthlyStats.bills_generated}
                      </td>
                      <td className="text-right py-2">
                        {monthlyStats.bills_generated > 0 
                          ? ((monthlyStats.bills_paid / monthlyStats.bills_generated) * 100).toFixed(2) 
                          : 0}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
