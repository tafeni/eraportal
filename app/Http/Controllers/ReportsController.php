<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Operator;
use App\Models\Transaction;
use App\Models\TaxBill;
use Illuminate\Support\Facades\DB;

class ReportsController extends Controller
{
    /**
     * Display the reports index page.
     *
     * @return \Inertia\Response
     */
    public function index()
    {
        // Get real revenue data from database (monthly aggregation for current year)
        $currentYear = now()->year;
        $monthlyRevenue = Transaction::selectRaw('EXTRACT(MONTH FROM created_at) as month, SUM(winning_amount) as revenue')
            ->whereRaw('EXTRACT(YEAR FROM created_at) = ?', [$currentYear])
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('revenue', 'month')
            ->toArray();
        
        // Fill in missing months with 0
        $revenueByMonth = [];
        for ($i = 1; $i <= 12; $i++) {
            $revenueByMonth[] = $monthlyRevenue[$i] ?? 0;
        }
        
        $revenueData = [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'datasets' => [
                [
                    'label' => 'Revenue',
                    'data' => $revenueByMonth,
                ],
            ],
        ];

        // Get real compliance data from database (monthly aggregation for current year)
        $monthlyCompliance = [];
        for ($i = 1; $i <= 12; $i++) {
            $totalBills = TaxBill::whereRaw('EXTRACT(YEAR FROM created_at) = ?', [$currentYear])
                ->whereRaw('EXTRACT(MONTH FROM created_at) = ?', [$i])
                ->count();
            
            $paidBills = TaxBill::whereRaw('EXTRACT(YEAR FROM created_at) = ?', [$currentYear])
                ->whereRaw('EXTRACT(MONTH FROM created_at) = ?', [$i])
                ->where('status', 'paid')
                ->count();
            
            $monthlyCompliance[] = $totalBills > 0 ? round(($paidBills / $totalBills) * 100) : 0;
        }
        
        $complianceData = [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'datasets' => [
                [
                    'label' => 'Compliance Rate',
                    'data' => $monthlyCompliance,
                ],
            ],
        ];

        // Get real operator performance data from database
        $operatorPerformance = Operator::select(
            'operators.id',
            'operators.CoyRemitterName as name',
            DB::raw('COALESCE(SUM(transactions.winning_amount), 0) as revenue'),
            DB::raw('COUNT(DISTINCT transactions.taxpayer_id) as taxpayers')
        )
            ->leftJoin('transactions', 'operators.id', '=', 'transactions.operator_id')
            ->where('operators.status', 'active')
            ->groupBy('operators.id', 'operators.CoyRemitterName')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get()
            ->map(function ($operator) {
                // Calculate compliance rate based on paid vs total bills
                $totalBills = TaxBill::where('operator_id', $operator->id)->count();
                $paidBills = TaxBill::where('operator_id', $operator->id)
                    ->where('status', 'paid')
                    ->count();
                
                $complianceRate = $totalBills > 0 ? round(($paidBills / $totalBills) * 100) : 0;
                
                // Determine trend based on recent revenue comparison
                $currentMonthRevenue = Transaction::where('operator_id', $operator->id)
                    ->whereRaw('EXTRACT(MONTH FROM created_at) = ?', [now()->month])
                    ->whereRaw('EXTRACT(YEAR FROM created_at) = ?', [now()->year])
                    ->sum('winning_amount');
                
                $lastMonthRevenue = Transaction::where('operator_id', $operator->id)
                    ->whereRaw('EXTRACT(MONTH FROM created_at) = ?', [now()->subMonth()->month])
                    ->whereRaw('EXTRACT(YEAR FROM created_at) = ?', [now()->subMonth()->year])
                    ->sum('winning_amount');
                
                $trend = 'stable';
                if ($currentMonthRevenue > $lastMonthRevenue * 1.05) {
                    $trend = 'up';
                } elseif ($currentMonthRevenue < $lastMonthRevenue * 0.95) {
                    $trend = 'down';
                }
                
                return [
                    'name' => $operator->name,
                    'revenue' => (float) $operator->revenue,
                    'compliance' => $complianceRate,
                    'taxpayers' => (int) $operator->taxpayers,
                    'trend' => $trend,
                ];
            })
            ->toArray();

        // No report generation system implemented yet - return empty array
        // This will show "No recent reports" message in the UI
        $recentReports = [];

        return Inertia::render('Reports/Index', [
            'revenueData' => $revenueData,
            'complianceData' => $complianceData,
            'operatorPerformance' => $operatorPerformance,
            'recentReports' => $recentReports,
        ]);
    }

    /**
     * Generate a new report.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function generate(Request $request)
    {
        // Validate the request
        $request->validate([
            'type' => 'required|string|in:financial,compliance,performance,forecast',
            'date_range' => 'required|string|in:week,month,quarter,year,custom',
            'start_date' => 'required_if:date_range,custom|date|nullable',
            'end_date' => 'required_if:date_range,custom|date|nullable|after_or_equal:start_date',
        ]);

        // In a real application, this would generate the report
        // For now, we'll just redirect back with a success message
        return redirect()->route('reports.index')
            ->with('success', 'Report generation has been initiated. You will be notified when it is ready.');
    }

    /**
     * Download a generated report.
     *
     * @param  int  $report
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse|\Illuminate\Http\RedirectResponse
     */
    public function download($report)
    {
        // In a real application, this would retrieve and download the report
        // For now, we'll just redirect back with a message
        return redirect()->route('reports.index')
            ->with('info', 'This is a demo. In a production environment, this would download the report.');
    }
}
