<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TaxBill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class ReportController extends Controller
{
    /**
     * Display the operator reports page.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        // Get filter parameters
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');
        $transactionStatus = $request->input('transaction_status', 'all');
        $billStatus = $request->input('bill_status', 'all');
        
        // Build base transaction query with operator filter
        $transactionQuery = Transaction::where('operator_id', $operator->id);
        
        // Apply date filters if provided
        if ($dateFrom && $dateTo) {
            $transactionQuery->whereBetween('transaction_date', [$dateFrom, $dateTo]);
        }
        
        // Apply transaction status filter
        if ($transactionStatus !== 'all') {
            $transactionQuery->where('status', $transactionStatus);
        }
        
        // Build base tax bill query with operator filter
        $billQuery = TaxBill::where('operator_id', $operator->id);
        
        // Apply date filters to bills if provided
        if ($dateFrom && $dateTo) {
            $billQuery->whereBetween('created_at', [$dateFrom, $dateTo]);
        }
        
        // Apply bill status filter
        if ($billStatus !== 'all') {
            if ($billStatus === 'overdue') {
                $billQuery->where('status', 'pending')
                         ->where('created_at', '<', Carbon::now()->subDays(30));
            } else {
                $billQuery->where('status', $billStatus);
            }
        }
        
        // Get filtered stats
        $totalTransactions = (clone $transactionQuery)->count();
        $totalWinnings = (clone $transactionQuery)->sum('winning_amount');
        $totalTaxCollected = (clone $transactionQuery)->sum('tax_amount');
        $totalStakeValue = (clone $transactionQuery)->sum('bet_amount');
        
        // Get filtered bill stats
        $totalBillsCount = (clone $billQuery)->count();
        $totalBillsValue = (clone $billQuery)->sum('total_amount');
        
        // Get specific bill status counts
        $paidBillsQuery = clone $billQuery;
        $pendingBillsQuery = clone $billQuery;
        
        if ($billStatus === 'all') {
            $paidBillsValue = $paidBillsQuery->where('status', 'paid')->sum('total_amount');
            $pendingBillsValue = $pendingBillsQuery->where('status', 'pending')->sum('total_amount');
            $pendingBills = $pendingBillsQuery->where('status', 'pending')->count();
        } elseif ($billStatus === 'paid') {
            $paidBillsValue = $paidBillsQuery->sum('total_amount');
            $pendingBillsValue = 0;
            $pendingBills = 0;
        } elseif ($billStatus === 'pending') {
            $paidBillsValue = 0;
            $pendingBillsValue = $pendingBillsQuery->sum('total_amount');
            $pendingBills = $pendingBillsQuery->count();
        } elseif ($billStatus === 'overdue') {
            $paidBillsValue = 0;
            $pendingBillsValue = $pendingBillsQuery->sum('total_amount');
            $pendingBills = $pendingBillsQuery->count();
        } else {
            $paidBillsValue = $paidBillsQuery->where('status', 'paid')->sum('total_amount');
            $pendingBillsValue = $pendingBillsQuery->where('status', 'pending')->sum('total_amount');
            $pendingBills = $pendingBillsQuery->where('status', 'pending')->count();
        }
        
        // Get monthly transaction data for charts (apply filters to chart data too)
        $chartQuery = Transaction::where('operator_id', $operator->id);
        
        // Apply filters to chart data
        if ($dateFrom && $dateTo) {
            $chartQuery->whereBetween('transaction_date', [$dateFrom, $dateTo]);
        } else {
            // Default to current year if no date filter
            $chartQuery->whereRaw('EXTRACT(YEAR FROM transaction_date) = ?', [Carbon::now()->year]);
        }
        
        if ($transactionStatus !== 'all') {
            $chartQuery->where('status', $transactionStatus);
        }
        
        $monthlyData = $chartQuery->selectRaw('EXTRACT(MONTH FROM transaction_date) as month, COUNT(*) as count, SUM(winning_amount) as winnings, SUM(tax_amount) as tax')
            ->groupByRaw('EXTRACT(MONTH FROM transaction_date)')
            ->orderByRaw('EXTRACT(MONTH FROM transaction_date)')
            ->get();
            
        // Format chart data
        $months = [];
        $transactionCounts = [];
        $winningAmounts = [];
        $taxAmounts = [];
        
        // Initialize arrays with zeros for all months (1-12)
        for ($i = 1; $i <= 12; $i++) {
            $months[] = date('F', mktime(0, 0, 0, $i, 1));
            $transactionCounts[$i-1] = 0;
            $winningAmounts[$i-1] = 0;
            $taxAmounts[$i-1] = 0;
        }
        
        // Fill in actual data
        foreach ($monthlyData as $data) {
            $monthIndex = (int)$data->month - 1; // Convert to 0-based index
            $transactionCounts[$monthIndex] = (int)$data->count;
            $winningAmounts[$monthIndex] = (float)$data->winnings;
            $taxAmounts[$monthIndex] = (float)$data->tax;
        }
        
        // Prepare chart data for frontend
        $chartData = [
            'months' => $months,
            'transactionCounts' => $transactionCounts,
            'winningAmounts' => $winningAmounts,
            'taxAmounts' => $taxAmounts
        ];
        
        return Inertia::render('Operator/Reports/Index', [
            'operator' => $operator,
            'stats' => [
                'totalTransactions' => $totalTransactions,
                'totalWinnings' => $totalWinnings,
                'totalTaxCollected' => $totalTaxCollected,
                'pendingBills' => $pendingBills,
                // New financial metrics
                'totalStakeValue' => $totalStakeValue,
                'totalBillsCount' => $totalBillsCount,
                'totalBillsValue' => $totalBillsValue,
                'paidBillsValue' => $paidBillsValue,
                'pendingBillsValue' => $pendingBillsValue
            ],
            'chartData' => $chartData,
            'filters' => [
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'transaction_status' => $transactionStatus,
                'bill_status' => $billStatus,
                'period_type' => $request->input('period_type', 'custom')
            ]
        ]);
    }

    /**
     * Generate a specific report type.
     */
    public function generate(Request $request)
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
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        $request->validate([
            'report_type' => 'required|string|in:transactions,tax_bills,compliance',
            'date_from' => 'required|date',
            'date_to' => 'required|date|after_or_equal:date_from',
        ]);
        
        $reportType = $request->input('report_type');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');
        
        // Generate report data based on type
        $reportData = [];
        
        switch ($reportType) {
            case 'transactions':
                $reportData = Transaction::where('operator_id', $operator->id)
                    ->whereBetween('transaction_date', [$dateFrom, $dateTo])
                    ->get();
                break;
                
            case 'tax_bills':
                $reportData = TaxBill::where('operator_id', $operator->id)
                    ->whereBetween('created_at', [$dateFrom, $dateTo])
                    ->get();
                break;
                
            case 'compliance':
                // Compliance report logic
                $reportData = [
                    'total_transactions' => Transaction::where('operator_id', $operator->id)
                        ->whereBetween('transaction_date', [$dateFrom, $dateTo])
                        ->count(),
                    'tax_bills_paid' => TaxBill::where('operator_id', $operator->id)
                        ->where('status', 'paid')
                        ->whereBetween('created_at', [$dateFrom, $dateTo])
                        ->count(),
                    'tax_bills_pending' => TaxBill::where('operator_id', $operator->id)
                        ->where('status', 'pending')
                        ->whereBetween('created_at', [$dateFrom, $dateTo])
                        ->count(),
                ];
                break;
        }
        
        return Inertia::render('Operator/Reports/Show', [
            'operator' => $operator,
            'reportType' => $reportType,
            'dateFrom' => $dateFrom,
            'dateTo' => $dateTo,
            'reportData' => $reportData,
        ]);
    }

    /**
     * Export a report to CSV/PDF.
     */
    public function export(Request $request)
    {
        // Placeholder for export functionality
        return redirect()->back()->with('success', 'Report export functionality will be implemented soon.');
    }

    /**
     * Generate Monthly Summary Report
     */
    public function monthlySummary()
    {
        $user = auth()->user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        $currentMonth = Carbon::now()->startOfMonth();
        $endOfMonth = Carbon::now()->endOfMonth();
        
        // Get current month data
        $monthlyStats = [
            'transactions_count' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$currentMonth, $endOfMonth])
                ->count(),
            'total_winnings' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$currentMonth, $endOfMonth])
                ->sum('winning_amount'),
            'total_tax' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$currentMonth, $endOfMonth])
                ->sum('tax_amount'),
            'bills_generated' => TaxBill::where('operator_id', $operator->id)
                ->whereBetween('created_at', [$currentMonth, $endOfMonth])
                ->count(),
            'bills_paid' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'paid')
                ->whereBetween('created_at', [$currentMonth, $endOfMonth])
                ->count(),
            'bills_pending' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'pending')
                ->whereBetween('created_at', [$currentMonth, $endOfMonth])
                ->count(),
        ];
        
        // Get daily breakdown for the month
        $dailyData = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$currentMonth, $endOfMonth])
            ->selectRaw('DATE(transaction_date) as date, COUNT(*) as count, SUM(winning_amount) as winnings, SUM(tax_amount) as tax')
            ->groupBy('date')
            ->orderBy('date')
            ->get();
            
        return Inertia::render('Operator/Reports/MonthlySummary', [
            'operator' => $operator,
            'monthlyStats' => $monthlyStats,
            'dailyData' => $dailyData,
            'currentMonth' => $currentMonth->format('F Y'),
        ]);
    }

    /**
     * Generate Tax Compliance Report
     */
    public function taxCompliance()
    {
        $user = auth()->user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        // Get compliance metrics
        $complianceData = [
            'total_transactions' => Transaction::where('operator_id', $operator->id)->count(),
            'billed_transactions' => Transaction::where('operator_id', $operator->id)
                ->where('status', 'billed')
                ->count(),
            'unbilled_transactions' => Transaction::where('operator_id', $operator->id)
                ->where('status', '!=', 'billed')
                ->count(),
            'total_tax_bills' => TaxBill::where('operator_id', $operator->id)->count(),
            'paid_bills' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'paid')
                ->count(),
            'pending_bills' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'pending')
                ->count(),
            'overdue_bills' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'pending')
                ->where('created_at', '<', Carbon::now()->subDays(30))
                ->count(),
            'wht_submitted' => Transaction::where('operator_id', $operator->id)
                ->whereNotNull('wht_status')
                ->where('wht_status', 'success')
                ->count(),
            'wht_pending' => Transaction::where('operator_id', $operator->id)
                ->where('status', 'billed')
                ->whereNull('wht_status')
                ->count(),
        ];
        
        // Calculate compliance percentage
        $complianceData['billing_compliance'] = $complianceData['total_transactions'] > 0 
            ? round(($complianceData['billed_transactions'] / $complianceData['total_transactions']) * 100, 2)
            : 0;
            
        $complianceData['payment_compliance'] = $complianceData['total_tax_bills'] > 0
            ? round(($complianceData['paid_bills'] / $complianceData['total_tax_bills']) * 100, 2)
            : 0;
            
        $complianceData['wht_compliance'] = $complianceData['billed_transactions'] > 0
            ? round(($complianceData['wht_submitted'] / $complianceData['billed_transactions']) * 100, 2)
            : 0;
        
        // Get recent compliance activities
        $recentActivities = collect([
            TaxBill::where('operator_id', $operator->id)
                ->where('status', 'paid')
                ->latest()
                ->take(5)
                ->get()
                ->map(function ($bill) {
                    return [
                        'type' => 'bill_paid',
                        'description' => "Tax bill #{$bill->bill_number} paid",
                        'date' => $bill->updated_at,
                        'amount' => $bill->total_amount,
                    ];
                }),
            Transaction::where('operator_id', $operator->id)
                ->where('wht_status', 'success')
                ->latest('wht_submitted_at')
                ->take(5)
                ->get()
                ->map(function ($transaction) {
                    return [
                        'type' => 'wht_submitted',
                        'description' => "WHT submitted for transaction {$transaction->transaction_reference}",
                        'date' => $transaction->wht_submitted_at,
                        'amount' => $transaction->tax_amount,
                    ];
                }),
        ])->flatten()->sortByDesc('date')->take(10)->values();
        
        return Inertia::render('Operator/Reports/TaxCompliance', [
            'operator' => $operator,
            'complianceData' => $complianceData,
            'recentActivities' => $recentActivities,
        ]);
    }

    /**
     * Generate Annual Overview Report
     */
    public function annualOverview()
    {
        $user = auth()->user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }
        
        $currentYear = Carbon::now()->year;
        $startOfYear = Carbon::create($currentYear, 1, 1);
        $endOfYear = Carbon::create($currentYear, 12, 31);
        
        // Get annual statistics
        $annualStats = [
            'total_transactions' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$startOfYear, $endOfYear])
                ->count(),
            'total_winnings' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$startOfYear, $endOfYear])
                ->sum('winning_amount'),
            'total_tax_collected' => Transaction::where('operator_id', $operator->id)
                ->whereBetween('transaction_date', [$startOfYear, $endOfYear])
                ->sum('tax_amount'),
            'tax_bills_generated' => TaxBill::where('operator_id', $operator->id)
                ->whereBetween('created_at', [$startOfYear, $endOfYear])
                ->count(),
            'tax_bills_paid' => TaxBill::where('operator_id', $operator->id)
                ->where('status', 'paid')
                ->whereBetween('created_at', [$startOfYear, $endOfYear])
                ->count(),
            'average_transaction_value' => 0,
            'peak_month' => '',
            'growth_rate' => 0,
        ];
        
        // Calculate average transaction value
        if ($annualStats['total_transactions'] > 0) {
            $annualStats['average_transaction_value'] = $annualStats['total_winnings'] / $annualStats['total_transactions'];
        }
        
        // Get monthly breakdown for the year
        $monthlyBreakdown = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$startOfYear, $endOfYear])
            ->selectRaw('EXTRACT(MONTH FROM transaction_date) as month, COUNT(*) as count, SUM(winning_amount) as winnings, SUM(tax_amount) as tax')
            ->groupByRaw('EXTRACT(MONTH FROM transaction_date)')
            ->orderByRaw('EXTRACT(MONTH FROM transaction_date)')
            ->get();
            
        // Find peak month
        $peakMonth = $monthlyBreakdown->sortByDesc('count')->first();
        if ($peakMonth) {
            $annualStats['peak_month'] = date('F', mktime(0, 0, 0, $peakMonth->month, 1));
        }
        
        // Calculate growth rate (compare with previous year)
        $previousYear = $currentYear - 1;
        $previousYearStart = Carbon::create($previousYear, 1, 1);
        $previousYearEnd = Carbon::create($previousYear, 12, 31);
        
        $previousYearTransactions = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$previousYearStart, $previousYearEnd])
            ->count();
            
        if ($previousYearTransactions > 0) {
            $annualStats['growth_rate'] = round((($annualStats['total_transactions'] - $previousYearTransactions) / $previousYearTransactions) * 100, 2);
        }
        
        // Format monthly data for charts
        $chartData = [
            'months' => [],
            'transactions' => [],
            'winnings' => [],
            'tax' => [],
        ];
        
        for ($i = 1; $i <= 12; $i++) {
            $chartData['months'][] = date('M', mktime(0, 0, 0, $i, 1));
            $monthData = $monthlyBreakdown->where('month', $i)->first();
            $chartData['transactions'][] = $monthData ? (int)$monthData->count : 0;
            $chartData['winnings'][] = $monthData ? (float)$monthData->winnings : 0;
            $chartData['tax'][] = $monthData ? (float)$monthData->tax : 0;
        }
        
        return Inertia::render('Operator/Reports/AnnualOverview', [
            'operator' => $operator,
            'annualStats' => $annualStats,
            'chartData' => $chartData,
            'currentYear' => $currentYear,
        ]);
    }
}
