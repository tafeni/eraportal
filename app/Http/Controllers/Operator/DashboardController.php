<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TaxBill;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Display the operator dashboard with analytics.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            \Log::warning('Non-operator user attempted to access operator dashboard', ['user_id' => $user->id]);
            abort(403, 'Access denied. Only operators and operator staff can access this dashboard.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            // For operator staff, get the parent's operator record
            $operator = $user->parent->operator;
        }
        
        if (!$operator) {
            \Log::error('Operator user has no operator record', ['user_id' => $user->id]);
            abort(500, 'Operator record not found.');
        }

        // Get date range filter for trends only
        $period = $request->get('period', 'weekly');
        $startDate = $this->getStartDate($period);
        $endDate = Carbon::now();

        // Base query for operator transactions (all-time for main stats)
        $allTimeTransactionsQuery = Transaction::where('operator_id', $operator->id);
        
        // Period-filtered query for trends
        $periodTransactionsQuery = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$startDate, $endDate]);

        // Dashboard statistics (all-time data for main cards)
        $stats = [
            'totalWinnings' => $allTimeTransactionsQuery->sum('winning_amount'),
            'totalTaxAmount' => $allTimeTransactionsQuery->sum('tax_amount'),
            'totalTransactions' => $allTimeTransactionsQuery->count(),
            'uniquePunters' => $allTimeTransactionsQuery->distinct('taxpayer_id')->count(),
            'averageWinning' => $allTimeTransactionsQuery->avg('winning_amount'),
            'complianceRate' => $this->calculateComplianceRate($operator->id),
            // Period-specific stats for comparison
            'periodWinnings' => $periodTransactionsQuery->sum('winning_amount'),
            'periodTransactions' => $periodTransactionsQuery->count(),
        ];

        // Recent transactions (last 10)
        $recentTransactions = Transaction::with(['taxpayer', 'operator'])
            ->where('operator_id', $operator->id)
            ->orderBy('transaction_date', 'desc')
            ->limit(10)
            ->get();

        // Top winners for the operator (period-filtered)
        $topWinners = Transaction::select('taxpayer_id', 'punter_full_name', 'punter_email')
            ->selectRaw('SUM(winning_amount) as total_winnings, COUNT(*) as win_count')
            ->where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->groupBy('taxpayer_id', 'punter_full_name', 'punter_email')
            ->orderBy('total_winnings', 'desc')
            ->limit(5)
            ->get();

        // Daily/Weekly/Monthly trends
        $trendsData = $this->getTrendsData($operator->id, $period);

        // Pending tax bills
        $pendingBills = TaxBill::where('operator_id', $operator->id)
            ->where('status', 'pending')
            ->count();

        // Debug: Log what we're passing to the view
        \Log::info('Operator Dashboard Data', [
            'operator_id' => $operator->id,
            'operator_name' => $operator->name,
            'stats' => $stats,
            'period' => $period,
            'date_range' => [$startDate->toDateString(), $endDate->toDateString()],
            'all_time_transactions_count' => $allTimeTransactionsQuery->count(),
            'period_transactions_count' => $periodTransactionsQuery->count(),
            'recentTransactions_count' => $recentTransactions->count(),
            'topWinners_count' => $topWinners->count(),
            'trendsData_count' => count($trendsData),
            'pendingBills' => $pendingBills,
        ]);

        return Inertia::render('Operator/Dashboard', [
            'operator' => $operator,
            'stats' => $stats,
            'recentTransactions' => $recentTransactions,
            'topWinners' => $topWinners,
            'trendsData' => $trendsData,
            'pendingBills' => $pendingBills,
            'period' => $period,
        ]);
    }

    /**
     * Get start date based on period.
     */
    private function getStartDate($period)
    {
        switch ($period) {
            case 'weekly':
                return Carbon::now()->startOfWeek();
            case 'monthly':
                return Carbon::now()->startOfMonth();
            case 'yearly':
                return Carbon::now()->startOfYear();
            default: // daily
                return Carbon::now()->startOfDay();
        }
    }

    /**
     * Calculate compliance rate for operator.
     */
    private function calculateComplianceRate($operatorId)
    {
        $totalBills = TaxBill::where('operator_id', $operatorId)->count();
        $paidBills = TaxBill::where('operator_id', $operatorId)
            ->whereIn('status', ['paid', 'partially_paid'])
            ->count();

        return $totalBills > 0 ? round(($paidBills / $totalBills) * 100, 2) : 0;
    }

    /**
     * Get trends data for charts.
     */
    private function getTrendsData($operatorId, $period)
    {
        $days = $period === 'weekly' ? 7 : ($period === 'monthly' ? 30 : 1);
        $startDate = Carbon::now()->subDays($days - 1)->startOfDay();
        
        $trends = [];
        for ($i = 0; $i < $days; $i++) {
            $date = $startDate->copy()->addDays($i);
            $dayData = Transaction::where('operator_id', $operatorId)
                ->whereDate('transaction_date', $date)
                ->selectRaw('
                    DATE(transaction_date) as date,
                    SUM(winning_amount) as total_winnings,
                    SUM(tax_amount) as total_tax,
                    COUNT(*) as transaction_count
                ')
                ->groupBy('date')
                ->first();

            $trends[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $date->format($period === 'monthly' ? 'M d' : 'D'),
                'winnings' => $dayData->total_winnings ?? 0,
                'tax' => $dayData->total_tax ?? 0,
                'transactions' => $dayData->transaction_count ?? 0,
            ];
        }

        return $trends;
    }

    /**
     * Export dashboard data as a CSV report.
     */
    public function exportReport(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            \Log::warning('Non-operator user attempted to export report', ['user_id' => $user->id]);
            abort(403, 'Access denied. Only operators and operator staff can export reports.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            // For operator staff, get the parent's operator record
            $operator = $user->parent->operator;
        }
        
        if (!$operator) {
            \Log::error('Operator user has no operator record', ['user_id' => $user->id]);
            abort(500, 'Operator record not found.');
        }

        // Get date range filter
        $period = $request->get('period', 'weekly');
        $startDate = $this->getStartDate($period);
        $endDate = Carbon::now();

        // Get transactions for the period
        $transactions = Transaction::with(['taxpayer'])
            ->where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->orderBy('transaction_date', 'desc')
            ->get();

        // Generate filename
        $filename = "withholding_tax_report_{$operator->id}_{$period}_" . date('Y-m-d') . ".csv";
        
        // Create a temporary file
        $tempFilePath = storage_path('app/temp/' . uniqid('report_') . '.csv');
        
        // Ensure the directory exists
        if (!file_exists(dirname($tempFilePath))) {
            mkdir(dirname($tempFilePath), 0755, true);
        }
        
        // Open file for writing
        $file = fopen($tempFilePath, 'w');
        
        // Add CSV headers
        fputcsv($file, [
            'Date',
            'Transaction Reference',
            'Punter Name',
            'Tax ID',
            'Winning Amount',
            'Tax Amount',
            'Status'
        ]);

        // Add transaction data
        foreach ($transactions as $transaction) {
            fputcsv($file, [
                Carbon::parse($transaction->transaction_date)->format('Y-m-d'),
                $transaction->transaction_reference,
                $transaction->punter_full_name,
                $transaction->taxpayer ? $transaction->taxpayer->tax_id : 'N/A',
                number_format($transaction->winning_amount, 2, '.', ''),
                number_format($transaction->tax_amount, 2, '.', ''),
                $transaction->status
            ]);
        }

        // Add summary rows
        fputcsv($file, []);
        fputcsv($file, [
            'Report Period:',
            ucfirst($period) . ' (' . $startDate->format('Y-m-d') . ' to ' . $endDate->format('Y-m-d') . ')'
        ]);
        fputcsv($file, [
            'Total Transactions:',
            $transactions->count()
        ]);
        fputcsv($file, [
            'Total Winnings:',
            number_format($transactions->sum('winning_amount'), 2, '.', ',')
        ]);
        fputcsv($file, [
            'Total Tax:',
            number_format($transactions->sum('tax_amount'), 2, '.', ',')
        ]);
        fputcsv($file, [
            'Generated On:',
            now()->format('Y-m-d H:i:s')
        ]);

        // Close the file
        fclose($file);

        \Log::info('Operator exported report', [
            'operator_id' => $operator->id,
            'period' => $period,
            'transactions_count' => $transactions->count(),
            'file_path' => $tempFilePath
        ]);

        // Return file download response and delete after sending
        return response()->download($tempFilePath, $filename, [
            'Content-Type' => 'text/csv',
        ])->deleteFileAfterSend(true);
    }
}
