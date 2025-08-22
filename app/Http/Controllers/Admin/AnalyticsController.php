<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Operator;
use App\Models\Transaction;
use App\Models\TaxBill;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Facades\Response;

class AnalyticsController extends Controller
{
    /**
     * Display comprehensive analytics dashboard
     */
    public function index(Request $request)
    {
        // Get operators first (confirmed working)
        $operators = [];
        $taxpayers = [];
        
        try {
            $operators = Operator::select('id', 'CoyRemitterName as name', 'rc_number')
                ->whereNotNull('CoyRemitterName')
                ->where('CoyRemitterName', '!=', '')
                ->where('status', 'active')
                ->get()
                ->toArray();
            
            $taxpayers = Taxpayer::select('id', 'first_name', 'last_name', 'tax_id')
                ->selectRaw("CONCAT(first_name, ' ', last_name) as name")
                ->get()->toArray();
            
            \Log::info('Real operators fetched successfully:', [
                'operators_count' => count($operators),
                'operators_data' => $operators
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error fetching operators: ' . $e->getMessage());
            $operators = [];
            $taxpayers = [];
        }

        try {
            $dateRange = $this->getDateRange($request);
            $filters = $this->getFilters($request);
            
            // Process analytics with individual error handling
            $analytics = [];
            
            // Overview metrics (essential for dashboard cards)
            try {
                $analytics['overview'] = $this->getOverviewMetrics($dateRange, $filters);
                \Log::info('Overview metrics completed successfully');
            } catch (\Exception $e) {
                \Log::error('Error in getOverviewMetrics: ' . $e->getMessage());
                $analytics['overview'] = [
                    'total_transactions' => 0,
                    'total_winnings' => 0,
                    'total_withholding_tax' => 0,
                    'total_operators' => 0,
                    'active_taxpayers' => 0,
                    'average_transaction' => 0,
                    'tax_rate' => 0,
                    'total_stake_value' => 0,
                    'total_bills_count' => 0,
                    'total_bills_value' => 0,
                    'outstanding_bills_value' => 0,
                    'paid_bills_value' => 0,
                    'pending_bills_value' => 0,
                    'growth_metrics' => [
                        'winnings_growth' => 0,
                        'tax_growth' => 0,
                        'stake_growth' => 0,
                    ],
                ];
            }
            
            // Other analytics with fallbacks
            try {
                $analytics['withholding_tax'] = $this->getWithholdingTaxAnalytics($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getWithholdingTaxAnalytics: ' . $e->getMessage());
                $analytics['withholding_tax'] = [];
            }
            
            try {
                $analytics['operators'] = $this->getOperatorPerformance($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getOperatorPerformance: ' . $e->getMessage());
                $analytics['operators'] = [];
            }
            
            try {
                $analytics['transaction_trends'] = $this->getTransactionTrends($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getTransactionTrends: ' . $e->getMessage());
                $analytics['transaction_trends'] = [];
            }
            
            try {
                $analytics['tax_bill_analytics'] = $this->getTaxBillAnalytics($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getTaxBillAnalytics: ' . $e->getMessage());
                $analytics['tax_bill_analytics'] = [];
            }
            
            try {
                $analytics['compliance_metrics'] = $this->getComplianceMetrics($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getComplianceMetrics: ' . $e->getMessage());
                $analytics['compliance_metrics'] = [];
            }
            
            try {
                $analytics['geographical_data'] = $this->getGeographicalAnalytics($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getGeographicalAnalytics: ' . $e->getMessage());
                $analytics['geographical_data'] = [];
            }
            
            try {
                $analytics['revenue_projections'] = $this->getRevenueProjections($dateRange, $filters);
            } catch (\Exception $e) {
                \Log::error('Error in getRevenueProjections: ' . $e->getMessage());
                $analytics['revenue_projections'] = [];
            }

            return Inertia::render('Admin/Analytics/Index', [
                'analytics' => $analytics,
                'operators' => $operators,
                'taxpayers' => $taxpayers,
                'filters' => $filters,
                'dateRange' => $dateRange,
                'success' => 'Analytics data loaded successfully with real operators',
            ]);
        } catch (\Exception $e) {
            \Log::error('Critical Analytics Controller Exception:', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            
            // Return with operators even if analytics fail
            return Inertia::render('Admin/Analytics/Index', [
                'analytics' => [
                    'overview' => [
                        'total_transactions' => 0,
                        'total_winnings' => 0,
                        'total_withholding_tax' => 0,
                        'total_operators' => 0,
                        'active_taxpayers' => 0,
                        'average_transaction' => 0,
                        'tax_rate' => 0,
                        'total_stake_value' => 0,
                        'total_bills_count' => 0,
                        'total_bills_value' => 0,
                        'paid_bills_value' => 0,
                        'pending_bills_value' => 0,
                        'growth_metrics' => [
                            'winnings_growth' => 0,
                            'tax_growth' => 0,
                            'stake_growth' => 0,
                        ],
                    ],
                    'withholding_tax' => [],
                    'operators' => [],
                    'transaction_trends' => [],
                    'tax_bill_analytics' => [],
                    'compliance_metrics' => [],
                    'geographical_data' => [],
                    'revenue_projections' => [],
                ],
                'operators' => $operators,
                'taxpayers' => $taxpayers,
                'filters' => [],
                'dateRange' => [
                    'start' => now()->subMonth()->format('Y-m-d'),
                    'end' => now()->format('Y-m-d'),
                ],
                'error' => 'Analytics processing failed, but operators are available',
            ]);
        }
    }

    /**
     * Export analytics data in various formats
     */
    public function export(Request $request)
    {
        $format = $request->get('format', 'csv');
        $type = $request->get('type', 'overview');
        $dateRange = $this->getDateRange($request);
        $filters = $this->getFilters($request);

        switch ($type) {
            case 'withholding_tax':
                return $this->exportWithholdingTaxData($format, $dateRange, $filters);
            case 'operators':
            case 'operator_performance':
                return $this->exportOperatorPerformance($format, $dateRange, $filters);
            case 'transaction_trends':
                return $this->exportTransactionSummary($format, $dateRange, $filters);
            case 'compliance':
                return $this->exportComplianceData($format, $dateRange, $filters);
            case 'geographical':
                return $this->exportGeographicalData($format, $dateRange, $filters);
            case 'tax_bills':
                return $this->exportTaxBillData($format, $dateRange, $filters);
            case 'overview':
            default:
                return $this->exportOverviewData($format, $dateRange, $filters);
        }
    }

    /**
     * Get overview metrics
     */
    private function getOverviewMetrics($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        // Include all transactions for financial calculations (as per business requirements)
        $totalTransactions = (clone $baseQuery)->count();
        $totalWinnings = (clone $baseQuery)->sum('winning_amount'); // Sum of all winnings (gross)
        $totalWithholdingTax = (clone $baseQuery)->sum('tax_amount'); // Tax collected (5% of winnings)
        $totalOperators = Operator::count();

        // FINANCIAL METRICS
        // Total Stake Value = Sum of all bet amounts (total bets placed)
        $totalStakeValue = (clone $baseQuery)->sum('bet_amount');
        
        // 2. Tax Bills metrics with status filtering
        $billsQuery = TaxBill::whereBetween('created_at', [$dateRange['start'], $dateRange['end']]);
        if (isset($filters['operator_id']) && $filters['operator_id']) {
            $billsQuery->where('operator_id', $filters['operator_id']);
        }
        if (isset($filters['bill_status']) && $filters['bill_status']) {
            $billsQuery->where('status', $filters['bill_status']);
        }
        
        $totalBillsCount = (clone $billsQuery)->count();
        $totalBillsValue = (clone $billsQuery)->sum('total_amount');
        $outstandingBillsValue = (clone $billsQuery)->where('status', '!=', 'paid')->sum('total_amount');
        $paidBillsValue = (clone $billsQuery)->where('status', 'paid')->sum('total_amount');
        $pendingBillsValue = (clone $billsQuery)->where('status', '!=', 'paid')->sum('total_amount');
        
        // Previous period comparison - all transactions (consistent with current period)
        $previousPeriod = $this->getPreviousPeriod($dateRange);
        $previousQuery = Transaction::whereBetween('transactions.created_at', [$previousPeriod['start'], $previousPeriod['end']]);
        $this->applyFilters($previousQuery, $filters);

        $previousTotalWinnings = $previousQuery->sum('winning_amount');
        $previousWithholdingTax = $previousQuery->sum('tax_amount');
        $previousStakeValue = $previousQuery->sum('bet_amount');

        return [
            'total_transactions' => $totalTransactions,
            'total_winnings' => $totalWinnings,
            'total_withholding_tax' => $totalWithholdingTax,
            'total_operators' => $totalOperators,
            'average_transaction' => $totalTransactions > 0 ? $totalStakeValue / $totalTransactions : 0,
            'tax_rate' => $totalWinnings > 0 ? ($totalWithholdingTax / $totalWinnings) * 100 : 0,
            // NEW FINANCIAL METRICS
            'total_stake_value' => $totalStakeValue,
            'total_bills_count' => $totalBillsCount,
            'total_bills_value' => $totalBillsValue,
            'outstanding_bills_value' => $outstandingBillsValue,
            'paid_bills_value' => $paidBillsValue,
            'pending_bills_value' => $pendingBillsValue,
            'growth_metrics' => [
                'winnings_growth' => $this->calculateGrowthRate($totalWinnings, $previousTotalWinnings),
                'tax_growth' => $this->calculateGrowthRate($totalWithholdingTax, $previousWithholdingTax),
                'stake_growth' => $this->calculateGrowthRate($totalStakeValue, $previousStakeValue),
            ],
        ];
    }

    /**
     * Get withholding tax analytics
     */
    private function getWithholdingTaxAnalytics($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        // Monthly withholding tax collection trends
        $monthlyTrends = (clone $baseQuery)
            ->select(
                $this->getMonthYearSelect('transactions.created_at', 'month'),
                DB::raw('SUM(tax_amount) as total_tax'),
                DB::raw('COUNT(*) as transaction_count')
            )
            ->groupBy($this->getMonthYearGroupBy('transactions.created_at'))
            ->orderBy($this->getMonthYearOrderBy('transactions.created_at'))
            ->get();

        // Tax rate distribution (5%, 10%, other rates)
        $rateDistribution = [
            'rate_5' => (clone $baseQuery)->where(DB::raw('(tax_amount / winning_amount) * 100'), '>=', 4.5)
                ->where(DB::raw('(tax_amount / winning_amount) * 100'), '<', 7.5)->count(),
            'rate_10' => (clone $baseQuery)->where(DB::raw('(tax_amount / winning_amount) * 100'), '>=', 7.5)
                ->where(DB::raw('(tax_amount / winning_amount) * 100'), '<', 12.5)->count(),
            'other' => (clone $baseQuery)->where(function($q) {
                $q->where(DB::raw('(tax_amount / winning_amount) * 100'), '<', 4.5)
                  ->orWhere(DB::raw('(tax_amount / winning_amount) * 100'), '>=', 12.5);
            })->count(),
        ];

        // Calculate key metrics
        $totalTax = (clone $baseQuery)->sum('tax_amount');
        $totalWinnings = (clone $baseQuery)->sum('winning_amount');
        $transactionCount = (clone $baseQuery)->count();
        $taxBillCount = TaxBill::whereBetween('created_at', [$dateRange['start'], $dateRange['end']])->count();

        return [
            'monthly_trends' => $monthlyTrends,
            'rate_distribution' => $rateDistribution,
            'collection_rate' => $totalWinnings > 0 ? ($totalTax / $totalWinnings) * 100 : 0,
            'average_tax_per_transaction' => $transactionCount > 0 ? $totalTax / $transactionCount : 0,
            'total_tax_bills' => $taxBillCount,
            'total_collected' => $totalTax,
            'compliance_rate' => $this->calculateComplianceRate($baseQuery),
        ];
    }

    /**
     * Get operator performance analytics
     */
    private function getOperatorPerformance($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        // Operator performance data for charts
        $operatorPerformance = (clone $baseQuery)
            ->join('operators', 'transactions.operator_id', '=', 'operators.id')
            ->select(
                'operators.id',
                'operators.name',
                'operators.rc_number',
                DB::raw('COUNT(*) as transaction_count'),
                DB::raw('SUM(winning_amount) as total_winnings'),
                DB::raw('SUM(tax_amount) as total_tax'),
                DB::raw('COUNT(DISTINCT taxpayer_id) as unique_taxpayers'),
                DB::raw('AVG(winning_amount) as avg_winning_amount'),
                DB::raw('MAX(winning_amount) as highest_winning'),
                DB::raw('MIN(created_at) as first_transaction'),
                DB::raw('MAX(created_at) as latest_transaction')
            )
            ->groupBy('operators.id', 'operators.name', 'operators.rc_number')
            ->orderBy('total_tax', 'desc')
            ->get();

        // Top performers (sorted by tax collected)
        $topPerformers = $operatorPerformance->sortByDesc('total_tax')->take(10);

        return [
            'performance' => $operatorPerformance,
            'top_performers' => $topPerformers->values(),
            'total_operators' => $operatorPerformance->count(),
            'performance_summary' => [
                'best_performer' => $topPerformers->first(),
                'total_tax_collected' => $operatorPerformance->sum('total_tax'),
                'average_tax_per_operator' => $operatorPerformance->avg('total_tax'),
                'most_active' => $operatorPerformance->sortByDesc('transaction_count')->first(),
            ],
        ];
    }

    /**
     * Get transaction trends analytics
     */
    private function getTransactionTrends($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        // Hourly transaction pattern
        $hourlyPattern = (clone $baseQuery)
            ->select(
                DB::raw('EXTRACT(HOUR FROM transactions.created_at) as hour'),
                DB::raw('COUNT(*) as transaction_count'),
                DB::raw('SUM(winning_amount) as total_winnings'),
                DB::raw('AVG(winning_amount) as avg_winning')
            )
            ->groupBy(DB::raw('EXTRACT(HOUR FROM transactions.created_at)'))
            ->orderBy('hour')
            ->get();

        // Weekly pattern
        $weeklyPattern = (clone $baseQuery)
            ->select(
                DB::raw('EXTRACT(DOW FROM transactions.created_at) as day_of_week'),
                DB::raw('COUNT(*) as transaction_count'),
                DB::raw('SUM(winning_amount) as total_winnings')
            )
            ->groupBy(DB::raw('EXTRACT(DOW FROM transactions.created_at)'))
            ->orderBy('day_of_week')
            ->get();

        // Transaction size distribution
        $sizeDistribution = (clone $baseQuery)
            ->select(
                DB::raw('CASE 
                    WHEN winning_amount < 1000 THEN "Under ₦1,000"
                    WHEN winning_amount < 10000 THEN "₦1,000 - ₦10,000"
                    WHEN winning_amount < 50000 THEN "₦10,000 - ₦50,000"
                    WHEN winning_amount < 100000 THEN "₦50,000 - ₦100,000"
                    WHEN winning_amount < 500000 THEN "₦100,000 - ₦500,000"
                    ELSE "Above ₦500,000"
                END as size_category'),
                DB::raw('COUNT(*) as transaction_count'),
                DB::raw('SUM(winning_amount) as total_amount'),
                DB::raw('SUM(tax_amount) as total_tax')
            )
            ->groupBy(DB::raw('CASE 
                WHEN winning_amount < 1000 THEN "Under ₦1,000"
                WHEN winning_amount < 10000 THEN "₦1,000 - ₦10,000"
                WHEN winning_amount < 50000 THEN "₦10,000 - ₦50,000"
                WHEN winning_amount < 100000 THEN "₦50,000 - ₦100,000"
                WHEN winning_amount < 500000 THEN "₦100,000 - ₦500,000"
                ELSE "Above ₦500,000"
            END'))
            ->get();

        return [
            'hourly_pattern' => $hourlyPattern,
            'weekly_pattern' => $weeklyPattern,
            'size_distribution' => $sizeDistribution,
            'trend_summary' => [
                'peak_hour' => $hourlyPattern->sortByDesc('transaction_count')->first(),
                'peak_day' => $weeklyPattern->sortByDesc('transaction_count')->first(),
                'most_common_size' => $sizeDistribution->sortByDesc('transaction_count')->first(),
                'highest_value_category' => $sizeDistribution->sortByDesc('total_amount')->first(),
            ],
        ];
    }

    /**
     * Get tax bill analytics
     */
    private function getTaxBillAnalytics($dateRange, $filters)
    {
        $baseQuery = TaxBill::whereBetween('created_at', [$dateRange['start'], $dateRange['end']]);
        
        if (isset($filters['operator_id'])) {
            $baseQuery->where('operator_id', $filters['operator_id']);
        }

        $billAnalytics = [
            'total_bills' => (clone $baseQuery)->count(),
            'total_amount' => (clone $baseQuery)->sum('total_amount'),
            'paid_bills' => (clone $baseQuery)->where('status', 'paid')->count(),
            'unpaid_bills' => (clone $baseQuery)->where('status', 'unpaid')->count(),
            'overdue_bills' => (clone $baseQuery)->where('status', 'unpaid')
                ->where('due_date', '<', now())->count(),
        ];

        // Bill status distribution
        $statusDistribution = (clone $baseQuery)
            ->select('status', DB::raw('COUNT(*) as count'), DB::raw('SUM(total_amount) as total'))
            ->groupBy('status')
            ->get();

        // Monthly bill generation
        $monthlyBills = (clone $baseQuery)
            ->select(
                $this->getMonthYearSelect('created_at', 'month'),
                DB::raw('COUNT(*) as bill_count'),
                DB::raw('SUM(total_amount) as total_amount')
            )
            ->groupBy($this->getMonthYearGroupBy('created_at'))
            ->orderBy($this->getMonthYearOrderBy('created_at'))
            ->get();

        return [
            'summary' => $billAnalytics,
            'status_distribution' => $statusDistribution,
            'monthly_bills' => $monthlyBills,
            'payment_rate' => $billAnalytics['total_bills'] > 0 ? 
                round(($billAnalytics['paid_bills'] / $billAnalytics['total_bills']) * 100, 2) : 0,
        ];
    }

    /**
     * Get compliance metrics
     */
    private function getComplianceMetrics($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        $totalTransactions = (clone $baseQuery)->count();
        $transactionsWithTax = (clone $baseQuery)->where('tax_amount', '>', 0)->count();
        $complianceRate = $totalTransactions > 0 ? ($transactionsWithTax / $totalTransactions) * 100 : 0;

        // Operator compliance
        $operatorCompliance = (clone $baseQuery)
            ->join('operators', 'transactions.operator_id', '=', 'operators.id')
            ->select(
                'operators.name',
                DB::raw('COUNT(*) as total_transactions'),
                DB::raw('COUNT(CASE WHEN tax_amount > 0 THEN 1 END) as compliant_transactions'),
                DB::raw('ROUND((COUNT(CASE WHEN tax_amount > 0 THEN 1 END) * 100.0 / COUNT(*)), 2) as compliance_rate')
            )
            ->groupBy('operators.id', 'operators.name')
            ->orderBy('compliance_rate', 'desc')
            ->get();

        return [
            'overall_compliance_rate' => round($complianceRate, 2),
            'total_transactions' => $totalTransactions,
            'compliant_transactions' => $transactionsWithTax,
            'non_compliant_transactions' => $totalTransactions - $transactionsWithTax,
            'operator_compliance' => $operatorCompliance,
            'compliance_trends' => $this->getComplianceTrends($dateRange, $filters),
        ];
    }

    /**
     * Get geographical analytics
     */
    private function getGeographicalAnalytics($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('transactions.created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        // State-wise analysis (if location data is available)
        $stateAnalysis = (clone $baseQuery)
            ->join('taxpayers', 'transactions.taxpayer_id', '=', 'taxpayers.id')
            ->select(
                'taxpayers.state',
                DB::raw('COUNT(*) as transaction_count'),
                DB::raw('SUM(winning_amount) as total_winnings'),
                DB::raw('SUM(tax_amount) as total_tax'),
                DB::raw('COUNT(DISTINCT taxpayers.id) as unique_taxpayers')
            )
            ->whereNotNull('taxpayers.state')
            ->groupBy('taxpayers.state')
            ->orderBy('total_tax', 'desc')
            ->get();

        return [
            'state_analysis' => $stateAnalysis,
            'top_performing_states' => $stateAnalysis->take(10),
            'geographical_summary' => [
                'total_states' => $stateAnalysis->count(),
                'highest_tax_state' => $stateAnalysis->first(),
                'most_active_state' => $stateAnalysis->sortByDesc('transaction_count')->first(),
            ],
        ];
    }

    /**
     * Get revenue projections
     */
    private function getRevenueProjections($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        $dailyAverage = (clone $baseQuery)->sum('tax_amount') / 
            (Carbon::parse($dateRange['start'])->diffInDays(Carbon::parse($dateRange['end'])) + 1);

        $monthlyProjection = $dailyAverage * 30;
        $yearlyProjection = $dailyAverage * 365;

        return [
            'daily_average' => round($dailyAverage, 2),
            'monthly_projection' => round($monthlyProjection, 2),
            'yearly_projection' => round($yearlyProjection, 2),
            'growth_scenarios' => [
                'conservative' => round($yearlyProjection * 1.05, 2), // 5% growth
                'moderate' => round($yearlyProjection * 1.15, 2), // 15% growth
                'optimistic' => round($yearlyProjection * 1.25, 2), // 25% growth
            ],
        ];
    }

    // Helper methods for database compatibility and utility functions
    private function getDateRange($request)
    {
        $start = $request->get('start_date', now()->subMonth()->format('Y-m-d'));
        $end = $request->get('end_date', now()->format('Y-m-d'));
        
        return [
            'start' => Carbon::parse($start)->startOfDay(),
            'end' => Carbon::parse($end)->endOfDay(),
        ];
    }

    private function getFilters($request)
    {
        return [
            'operator_id' => $request->get('operator_id'),
            'operator_rc_number' => $request->get('operator_rc_number'), // Added RC number filter
            'taxpayer_id' => $request->get('taxpayer_id'),
            'min_amount' => $request->get('min_amount'),
            'max_amount' => $request->get('max_amount'),
            'taxpayer_type' => $request->get('taxpayer_type'),
            'bill_status' => $request->get('bill_status'), // Added bill status filter
        ];
    }

    private function applyFilters($query, $filters)
    {
        // Helper function to check if a filter value is valid (not null, empty, "null" string, or "all")
        $isValidFilter = function($value) {
            if ($value === null || $value === '' || $value === 'null' || $value === 'all') {
                return false;
            }
            // Also check for numeric 0 which should be valid for amounts
            if (is_numeric($value) && $value == 0) {
                return true;
            }
            return !empty($value);
        };

        if ($isValidFilter($filters['operator_id'])) {
            $query->where('operator_id', $filters['operator_id']);
        }
        
        // Enhanced operator filtering by RC number
        if ($isValidFilter($filters['operator_rc_number'])) {
            $query->whereHas('operator', function($q) use ($filters) {
                $q->where('rc_number', 'LIKE', '%' . $filters['operator_rc_number'] . '%');
            });
        }
        
        if ($isValidFilter($filters['taxpayer_id'])) {
            $query->where('taxpayer_id', $filters['taxpayer_id']);
        }
        
        if ($isValidFilter($filters['min_amount'])) {
            $query->where('winning_amount', '>=', $filters['min_amount']);
        }
        
        if ($isValidFilter($filters['max_amount'])) {
            $query->where('winning_amount', '<=', $filters['max_amount']);
        }
        
        // Note: taxpayer_type filter removed as column doesn't exist in taxpayers table
        // Available columns: type_of_game, status, gender, business_sector, etc.
        if ($isValidFilter($filters['taxpayer_type'])) {
            $query->join('taxpayers', 'transactions.taxpayer_id', '=', 'taxpayers.id')
                  ->where('taxpayers.type_of_game', $filters['taxpayer_type']);
        }
    }

    private function getMonthYearSelect($column, $alias)
    {
        $driver = DB::connection()->getDriverName();
        
        if ($driver === 'pgsql') {
            return DB::raw("EXTRACT(YEAR FROM {$column}) || '-' || LPAD(EXTRACT(MONTH FROM {$column})::text, 2, '0') as {$alias}");
        } else {
            return DB::raw("DATE_FORMAT({$column}, '%Y-%m') as {$alias}");
        }
    }

    private function getMonthYearGroupBy($column)
    {
        $driver = DB::connection()->getDriverName();
        
        if ($driver === 'pgsql') {
            return DB::raw("EXTRACT(YEAR FROM {$column}), EXTRACT(MONTH FROM {$column})");
        } else {
            return DB::raw("DATE_FORMAT({$column}, '%Y-%m')");
        }
    }

    private function getMonthYearOrderBy($column)
    {
        $driver = DB::connection()->getDriverName();
        
        if ($driver === 'pgsql') {
            return DB::raw("EXTRACT(YEAR FROM {$column}), EXTRACT(MONTH FROM {$column})");
        } else {
            return DB::raw("DATE_FORMAT({$column}, '%Y-%m')");
        }
    }

    private function getPreviousPeriod($dateRange)
    {
        $days = Carbon::parse($dateRange['start'])->diffInDays(Carbon::parse($dateRange['end']));
        
        return [
            'start' => Carbon::parse($dateRange['start'])->subDays($days + 1),
            'end' => Carbon::parse($dateRange['start'])->subDay(),
        ];
    }

    private function calculateGrowthRate($current, $previous)
    {
        if ($previous == 0) return $current > 0 ? 100 : 0;
        return round((($current - $previous) / $previous) * 100, 2);
    }

    private function calculateComplianceRate($query)
    {
        $total = (clone $query)->count();
        $compliant = (clone $query)->where('tax_amount', '>', 0)->count();
        
        return $total > 0 ? round(($compliant / $total) * 100, 2) : 0;
    }

    private function getComplianceTrends($dateRange, $filters)
    {
        $baseQuery = Transaction::whereBetween('created_at', [$dateRange['start'], $dateRange['end']]);
        $this->applyFilters($baseQuery, $filters);

        return (clone $baseQuery)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as total_transactions'),
                DB::raw('COUNT(CASE WHEN tax_amount > 0 THEN 1 END) as compliant_transactions'),
                DB::raw('ROUND((COUNT(CASE WHEN tax_amount > 0 THEN 1 END) * 100.0 / COUNT(*)), 2) as compliance_rate')
            )
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get();
    }

    // Export methods will be implemented in the next part due to length constraints
    private function exportOverviewData($format, $dateRange, $filters)
    {
        // Implementation for exporting overview data
        $data = $this->getOverviewMetrics($dateRange, $filters);
        return $this->generateExport($data, $format, 'overview');
    }

    private function exportWithholdingTaxData($format, $dateRange, $filters)
    {
        // Implementation for exporting withholding tax data
        $data = $this->getWithholdingTaxAnalytics($dateRange, $filters);
        return $this->generateExport($data, $format, 'withholding_tax');
    }

    private function exportOperatorPerformance($format, $dateRange, $filters)
    {
        // Implementation for exporting operator performance data
        $data = $this->getOperatorPerformance($dateRange, $filters);
        return $this->generateExport($data, $format, 'operator_performance');
    }

    private function exportTransactionSummary($format, $dateRange, $filters)
    {
        // Implementation for exporting transaction summary
        $data = $this->getTransactionTrends($dateRange, $filters);
        return $this->generateExport($data, $format, 'transaction_summary');
    }

    private function exportTaxBillData($format, $dateRange, $filters)
    {
        // Implementation for exporting tax bill data
        $data = $this->getTaxBillAnalytics($dateRange, $filters);
        return $this->generateExport($data, $format, 'tax_bills');
    }

    private function exportComplianceData($format, $dateRange, $filters)
    {
        // Implementation for exporting compliance data
        $data = $this->getComplianceMetrics($dateRange, $filters);
        return $this->generateExport($data, $format, 'compliance');
    }

    private function exportGeographicalData($format, $dateRange, $filters)
    {
        // Implementation for exporting geographical data
        $data = $this->getGeographicalAnalytics($dateRange, $filters);
        return $this->generateExport($data, $format, 'geographical');
    }

    private function generateExport($data, $format, $type)
    {
        $filename = "analytics_{$type}_" . now()->format('Y_m_d_H_i_s');
        
        switch ($format) {
            case 'csv':
                return $this->generateCSVExport($data, $filename);
            case 'excel':
                return $this->generateExcelExport($data, $filename);
            case 'pdf':
                return $this->generatePDFExport($data, $filename);
            default:
                return $this->generateCSVExport($data, $filename);
        }
    }

    private function generateCSVExport($data, $filename)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ];

        $callback = function() use ($data, $filename) {
            $file = fopen('php://output', 'w');
            
            // Handle different data types based on filename or data structure
            if (strpos($filename, 'overview') !== false) {
                // Overview data export
                fputcsv($file, ['Metric', 'Value', 'Growth Rate']);
                fputcsv($file, ['Total Transactions', $data['total_transactions'] ?? 0, ($data['growth_rates']['transactions'] ?? 0) . '%']);
                fputcsv($file, ['Total Winnings', '₦' . number_format($data['total_winnings'] ?? 0, 2), ($data['growth_rates']['winnings'] ?? 0) . '%']);
                fputcsv($file, ['Total Tax Collected', '₦' . number_format($data['total_withholding_tax'] ?? 0, 2), ($data['growth_rates']['tax'] ?? 0) . '%']);
                fputcsv($file, ['Active Taxpayers', $data['active_taxpayers'] ?? 0, ($data['growth_rates']['taxpayers'] ?? 0) . '%']);
                fputcsv($file, ['Average Transaction Value', '₦' . number_format($data['average_transaction_value'] ?? 0, 2), '']);
                fputcsv($file, ['Tax Rate', ($data['tax_rate'] ?? 0) . '%', '']);
            } 
            elseif (strpos($filename, 'withholding_tax') !== false) {
                // Withholding tax data export
                fputcsv($file, ['Month', 'Total Tax Collected', 'Transaction Count']);
                if (isset($data['monthly_trends'])) {
                    foreach ($data['monthly_trends'] as $trend) {
                        fputcsv($file, [
                            $trend->month ?? 'N/A',
                            '₦' . number_format($trend->total_tax ?? 0, 2),
                            $trend->transaction_count ?? 0
                        ]);
                    }
                }
                
                // Add rate distribution
                fputcsv($file, ['']); // Empty row
                fputcsv($file, ['Tax Rate Distribution']);
                fputcsv($file, ['Rate Type', 'Transaction Count']);
                if (isset($data['rate_distribution'])) {
                    fputcsv($file, ['5% Rate', $data['rate_distribution']['rate_5'] ?? 0]);
                    fputcsv($file, ['10% Rate', $data['rate_distribution']['rate_10'] ?? 0]);
                    fputcsv($file, ['Other Rates', $data['rate_distribution']['other'] ?? 0]);
                }
            }
            elseif (strpos($filename, 'operator_performance') !== false || isset($data['operator_metrics'])) {
                // Operator performance data export
                fputcsv($file, ['Operator', 'Total Transactions', 'Total Winnings', 'Total Tax', 'Tax Efficiency']);
                if (isset($data['operator_metrics'])) {
                    foreach ($data['operator_metrics'] as $metric) {
                        fputcsv($file, [
                            $metric['name'] ?? 'N/A',
                            $metric['total_transactions'] ?? 0,
                            '₦' . number_format($metric['total_winnings'] ?? 0, 2),
                            '₦' . number_format($metric['total_tax_collected'] ?? 0, 2),
                            ($metric['tax_efficiency'] ?? 0) . '%'
                        ]);
                    }
                }
            }
            elseif (strpos($filename, 'transaction_trends') !== false) {
                // Transaction trends data export
                fputcsv($file, ['Hour', 'Transaction Count']);
                if (isset($data['hourly_pattern'])) {
                    foreach ($data['hourly_pattern'] as $pattern) {
                        fputcsv($file, [
                            ($pattern->hour ?? 'N/A') . ':00',
                            $pattern->transaction_count ?? 0
                        ]);
                    }
                }
                
                // Add size distribution
                fputcsv($file, ['']); // Empty row
                fputcsv($file, ['Transaction Size Distribution']);
                fputcsv($file, ['Size Category', 'Transaction Count', 'Total Amount']);
                if (isset($data['size_distribution'])) {
                    foreach ($data['size_distribution'] as $size) {
                        fputcsv($file, [
                            $size->size_category ?? 'N/A',
                            $size->transaction_count ?? 0,
                            '₦' . number_format($size->total_amount ?? 0, 2)
                        ]);
                    }
                }
            }
            elseif (strpos($filename, 'compliance') !== false) {
                // Compliance data export
                fputcsv($file, ['Metric', 'Value']);
                fputcsv($file, ['Compliance Rate', ($data['compliance_rate'] ?? 0) . '%']);
                fputcsv($file, ['Overdue Bills', $data['overdue_bills'] ?? 0]);
                fputcsv($file, ['Average Payment Days', ($data['avg_payment_days'] ?? 0) . ' days']);
                fputcsv($file, ['Audit Score', ($data['audit_score'] ?? 0) . '/100']);
                
                // Add payment timeliness if available
                if (isset($data['payment_timeliness'])) {
                    fputcsv($file, ['']); // Empty row
                    fputcsv($file, ['Payment Timeliness']);
                    fputcsv($file, ['Category', 'Count', 'Percentage']);
                    foreach ($data['payment_timeliness'] as $timeliness) {
                        fputcsv($file, [
                            $timeliness['category'] ?? 'N/A',
                            $timeliness['count'] ?? 0,
                            ($timeliness['percentage'] ?? 0) . '%'
                        ]);
                    }
                }
            }
            else {
                // Generic data export - flatten the array
                fputcsv($file, ['Key', 'Value']);
                $this->flattenArrayForCSV($data, $file);
            }
            
            fclose($file);
        };

        return Response::stream($callback, 200, $headers);
    }
    
    private function flattenArrayForCSV($array, $file, $prefix = '')
    {
        foreach ($array as $key => $value) {
            $fullKey = $prefix ? $prefix . '.' . $key : $key;
            
            if (is_array($value) || is_object($value)) {
                $this->flattenArrayForCSV((array)$value, $file, $fullKey);
            } else {
                fputcsv($file, [$fullKey, $value]);
            }
        }
    }

    private function generateExcelExport($data, $filename)
    {
        // Excel export implementation would require a package like PhpSpreadsheet
        // For now, return CSV format
        return $this->generateCSVExport($data, $filename);
    }

    private function generatePDFExport($data, $filename)
    {
        // PDF export implementation would require a package like DomPDF
        // For now, return CSV format
        return $this->generateCSVExport($data, $filename);
    }
}
