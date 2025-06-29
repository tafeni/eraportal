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
        
        // Ensure user is an operator
        if (!$user->isOperator()) {
            \Log::warning('Non-operator user attempted to access operator dashboard', ['user_id' => $user->id]);
            abort(403, 'Access denied. Only operators can access this dashboard.');
        }

        $operator = $user->operator;
        
        if (!$operator) {
            \Log::error('Operator user has no operator record', ['user_id' => $user->id]);
            abort(500, 'Operator record not found.');
        }

        // Get date range filter
        $period = $request->get('period', 'daily');
        $startDate = $this->getStartDate($period);
        $endDate = Carbon::now();

        // Base query for operator transactions
        $transactionsQuery = Transaction::where('operator_id', $operator->id)
            ->whereBetween('transaction_date', [$startDate, $endDate]);

        // Dashboard statistics
        $stats = [
            'totalWinnings' => $transactionsQuery->sum('winning_amount'),
            'totalTaxAmount' => $transactionsQuery->sum('tax_amount'),
            'totalTransactions' => $transactionsQuery->count(),
            'uniquePunters' => $transactionsQuery->distinct('taxpayer_id')->count(),
            'averageWinning' => $transactionsQuery->avg('winning_amount'),
            'complianceRate' => $this->calculateComplianceRate($operator->id),
        ];

        // Recent transactions (last 10)
        $recentTransactions = Transaction::with(['taxpayer', 'operator'])
            ->where('operator_id', $operator->id)
            ->orderBy('transaction_date', 'desc')
            ->limit(10)
            ->get();

        // Top winners for the operator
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
            'operator' => $operator->toArray(),
            'stats' => $stats,
            'recentTransactions_count' => $recentTransactions->count(),
            'topWinners_count' => $topWinners->count(),
            'trendsData_count' => count($trendsData),
            'pendingBills' => $pendingBills,
            'period' => $period,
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
}
