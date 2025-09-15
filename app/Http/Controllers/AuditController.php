<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Transaction;
use App\Models\TaxBill;
use App\Models\Operator;
use App\Models\Taxpayer;
use Carbon\Carbon;

class AuditController extends Controller
{
    /**
     * Display the audit dashboard.
     */
    public function index()
    {
        // Get date ranges for analysis
        $today = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();
        $thisYear = Carbon::now()->startOfYear();

        // Overall compliance metrics
        $totalTransactions = Transaction::count();
        $totalTaxBills = TaxBill::count();
        $paidTaxBills = TaxBill::where('status', 'paid')->count();
        $pendingTaxBills = TaxBill::where('status', 'pending')->count();
        $overdueTaxBills = TaxBill::where('status', 'pending')
            ->where('due_date', '<', $today)
            ->count();

        // Calculate compliance rate
        $complianceRate = $totalTaxBills > 0 ? round(($paidTaxBills / $totalTaxBills) * 100, 2) : 0;

        // Operator compliance analysis
        $operators = Operator::with(['transactions', 'taxBills'])->get()->map(function ($operator) {
            $totalBills = $operator->taxBills->count();
            $paidBills = $operator->taxBills->where('status', 'paid')->count();
            $complianceRate = $totalBills > 0 ? round(($paidBills / $totalBills) * 100, 2) : 0;

            return [
                'id' => $operator->id,
                'name' => $operator->CoyRemitterName,
                'license' => $operator->license_number,
                'total_transactions' => $operator->transactions->count(),
                'total_bills' => $totalBills,
                'paid_bills' => $paidBills,
                'pending_bills' => $totalBills - $paidBills,
                'compliance_rate' => $complianceRate,
                'total_tax_amount' => $operator->taxBills->sum('total_amount'),
                'paid_tax_amount' => $operator->taxBills->where('status', 'paid')->sum('total_amount'),
                'status' => $operator->status,
                'last_transaction' => $operator->transactions->max('created_at'),
            ];
        });

        // Recent audit activities (using recent transactions and tax bills as audit trail)
        $recentActivities = collect();

        // Add recent transactions as audit activities
        $recentTransactions = Transaction::with(['taxpayer', 'operator'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'type' => 'transaction',
                    'action' => 'Transaction Submitted',
                    'description' => "Transaction {$transaction->transaction_reference} submitted by {$transaction->operator->CoyRemitterName}",
                    'operator' => $transaction->operator->CoyRemitterName,
                    'amount' => $transaction->winning_amount,
                    'tax_amount' => $transaction->tax_amount,
                    'status' => 'completed',
                    'created_at' => $transaction->created_at,
                ];
            });

        // Add recent tax bills as audit activities
        $recentTaxBills = TaxBill::with(['operator'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($taxBill) {
                return [
                    'id' => $taxBill->id,
                    'type' => 'tax_bill',
                    'action' => 'Tax Bill Generated',
                    'description' => "Tax Bill {$taxBill->bill_number} generated for {$taxBill->operator->CoyRemitterName}",
                    'operator' => $taxBill->operator->CoyRemitterName,
                    'amount' => $taxBill->total_amount,
                    'tax_amount' => $taxBill->total_amount,
                    'status' => $taxBill->status,
                    'created_at' => $taxBill->created_at,
                ];
            });

        $recentActivities = $recentTransactions->merge($recentTaxBills)
            ->sortByDesc('created_at')
            ->take(15)
            ->values();

        // Monthly compliance trends
        $monthlyTrends = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $monthStart = $month->copy()->startOfMonth();
            $monthEnd = $month->copy()->endOfMonth();

            $monthlyBills = TaxBill::whereBetween('created_at', [$monthStart, $monthEnd])->count();
            $monthlyPaid = TaxBill::whereBetween('created_at', [$monthStart, $monthEnd])
                ->where('status', 'paid')->count();

            $monthlyTrends[] = [
                'month' => $month->format('M Y'),
                'total_bills' => $monthlyBills,
                'paid_bills' => $monthlyPaid,
                'compliance_rate' => $monthlyBills > 0 ? round(($monthlyPaid / $monthlyBills) * 100, 2) : 0,
            ];
        }

        // Tax collection summary
        $taxSummary = [
            'total_tax_collected' => TaxBill::where('status', 'paid')->sum('total_amount'),
            'pending_tax_amount' => TaxBill::where('status', 'pending')->sum('total_amount'),
            'this_month_collected' => TaxBill::where('status', 'paid')
                ->whereBetween('created_at', [$thisMonth, $today])
                ->sum('total_amount'),
            'last_month_collected' => TaxBill::where('status', 'paid')
                ->whereBetween('created_at', [$lastMonth, $thisMonth])
                ->sum('total_amount'),
        ];

        // Risk assessment - operators with low compliance
        $riskOperators = $operators->filter(function ($operator) {
            return $operator['compliance_rate'] < 80 && $operator['total_bills'] > 0;
        })->sortBy('compliance_rate')->take(5);

        return Inertia::render('Admin/Audit/Index', [
            'auditData' => [
                'overview' => [
                    'total_transactions' => $totalTransactions,
                    'total_tax_bills' => $totalTaxBills,
                    'paid_tax_bills' => $paidTaxBills,
                    'pending_tax_bills' => $pendingTaxBills,
                    'overdue_tax_bills' => $overdueTaxBills,
                    'compliance_rate' => $complianceRate,
                ],
                'operators' => $operators,
                'recent_activities' => $recentActivities,
                'monthly_trends' => $monthlyTrends,
                'tax_summary' => $taxSummary,
                'risk_operators' => $riskOperators,
            ]
        ]);
    }

    /**
     * Display compliance reports and metrics.
     */
    public function compliance()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Compliance Metrics',
            'description' => 'View compliance rates and metrics for betting operators.'
        ]);
    }

    /**
     * Display audit reports.
     */
    public function reports()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Audit Reports',
            'description' => 'Generate and view detailed audit reports.'
        ]);
    }

    /**
     * Show the form for creating a new audit.
     */
    public function create()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Create Audit',
            'description' => 'Initiate a new audit for a betting operator.'
        ]);
    }

    /**
     * Store a newly created audit in storage.
     */
    public function store(Request $request)
    {
        // Placeholder for audit creation logic
        return redirect()->route('audit.index');
    }

    /**
     * Display the specified audit.
     */
    public function show(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Audit Details',
            'description' => 'View details of a specific audit.'
        ]);
    }

    /**
     * Show the form for editing the specified audit.
     */
    public function edit(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Edit Audit',
            'description' => 'Modify an existing audit record.'
        ]);
    }

    /**
     * Update the specified audit in storage.
     */
    public function update(Request $request, string $id)
    {
        // Placeholder for audit update logic
        return redirect()->route('audit.index');
    }

    /**
     * Remove the specified audit from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for audit deletion logic
        return redirect()->route('audit.index');
    }
}
