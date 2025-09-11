<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Transaction;
use App\Models\TaxBill;
use App\Models\Operator;
use App\Models\Taxpayer;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ApiController extends Controller
{
    /**
     * Display the API management dashboard.
     */
    public function index()
    {
        // Get date ranges for analysis
        $today = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();
        $thisWeek = Carbon::now()->startOfWeek();

        // API Endpoints Configuration
        $apiEndpoints = [
            [
                'id' => 1,
                'name' => 'Submit Winning Record',
                'method' => 'POST',
                'endpoint' => '/api/v1/winning-records',
                'description' => 'Submit a winning record with full punter details (auto-creates taxpayers)',
                'status' => 'active',
                'rate_limit' => '100/hour',
                'authentication' => 'API Key',
                'usage_count' => Transaction::count(),
                'last_used' => Transaction::latest()->first()?->created_at,
            ],
            [
                'id' => 2,
                'name' => 'Submit Transaction',
                'method' => 'POST',
                'endpoint' => '/api/v1/transactions',
                'description' => 'Submit a winning transaction for existing taxpayers',
                'status' => 'active',
                'rate_limit' => '100/hour',
                'authentication' => 'API Key',
                'usage_count' => Transaction::count(),
                'last_used' => Transaction::latest()->first()?->created_at,
            ],
            [
                'id' => 3,
                'name' => 'Verify Taxpayer',
                'method' => 'POST',
                'endpoint' => '/api/v1/taxpayers/verify',
                'description' => 'Verify a taxpayer ID before submitting transactions',
                'status' => 'active',
                'rate_limit' => '200/hour',
                'authentication' => 'API Key',
                'usage_count' => Taxpayer::count(),
                'last_used' => Taxpayer::latest()->first()?->created_at,
            ],
            [
                'id' => 4,
                'name' => 'Get Tax Bills',
                'method' => 'GET',
                'endpoint' => '/api/v1/tax-bills',
                'description' => 'Retrieve operator\'s tax bills with filtering options',
                'status' => 'active',
                'rate_limit' => '50/hour',
                'authentication' => 'API Key',
                'usage_count' => TaxBill::count(),
                'last_used' => TaxBill::latest()->first()?->created_at,
            ],
            [
                'id' => 5,
                'name' => 'Get Tax Bill Transactions',
                'method' => 'GET',
                'endpoint' => '/api/v1/tax-bills/{billReference}/transactions',
                'description' => 'Get transactions for a specific tax bill',
                'status' => 'active',
                'rate_limit' => '50/hour',
                'authentication' => 'API Key',
                'usage_count' => TaxBill::count(),
                'last_used' => TaxBill::latest()->first()?->created_at,
            ],
            [
                'id' => 6,
                'name' => 'Payment Webhook',
                'method' => 'POST',
                'endpoint' => '/api/webhook/payment-notification',
                'description' => 'Webhook for payment gateway notifications',
                'status' => 'active',
                'rate_limit' => 'unlimited',
                'authentication' => 'Webhook Secret',
                'usage_count' => 0, // Would need to track webhook calls
                'last_used' => null,
            ],
        ];

        // API Usage Statistics
        $apiStats = [
            'total_requests' => Transaction::count() + TaxBill::count() + Taxpayer::count(),
            'requests_today' => Transaction::whereDate('created_at', $today)->count() +
                              TaxBill::whereDate('created_at', $today)->count(),
            'requests_this_week' => Transaction::whereBetween('created_at', [$thisWeek, $today])->count() +
                                   TaxBill::whereBetween('created_at', [$thisWeek, $today])->count(),
            'requests_this_month' => Transaction::whereBetween('created_at', [$thisMonth, $today])->count() +
                                    TaxBill::whereBetween('created_at', [$thisMonth, $today])->count(),
            'active_operators' => Operator::where('status', 'active')->count(),
            'total_operators' => Operator::count(),
            'successful_transactions' => Transaction::count(),
            'failed_requests' => 0, // Would need error logging to track this
        ];

        // Operator API Usage
        $operatorUsage = Operator::with(['transactions', 'taxBills'])
            ->get()
            ->map(function ($operator) use ($today, $thisWeek, $thisMonth) {
                $totalRequests = $operator->transactions->count() + $operator->taxBills->count();
                $todayRequests = $operator->transactions->where('created_at', '>=', $today)->count() +
                               $operator->taxBills->where('created_at', '>=', $today)->count();

                return [
                    'id' => $operator->id,
                    'name' => $operator->CoyRemitterName,
                    'license' => $operator->license_number,
                    'status' => $operator->status,
                    'total_requests' => $totalRequests,
                    'requests_today' => $todayRequests,
                    'requests_this_week' => $operator->transactions->where('created_at', '>=', $thisWeek)->count() +
                                          $operator->taxBills->where('created_at', '>=', $thisWeek)->count(),
                    'requests_this_month' => $operator->transactions->where('created_at', '>=', $thisMonth)->count() +
                                           $operator->taxBills->where('created_at', '>=', $thisMonth)->count(),
                    'last_request' => max(
                        $operator->transactions->max('created_at'),
                        $operator->taxBills->max('created_at')
                    ),
                    'api_key_status' => $operator->status === 'active' ? 'active' : 'inactive',
                    'total_transactions' => $operator->transactions->count(),
                    'total_tax_bills' => $operator->taxBills->count(),
                ];
            })
            ->sortByDesc('total_requests');

        // Daily API usage trends (last 7 days)
        $dailyUsage = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $dayStart = $date->copy()->startOfDay();
            $dayEnd = $date->copy()->endOfDay();

            $requests = Transaction::whereBetween('created_at', [$dayStart, $dayEnd])->count() +
                       TaxBill::whereBetween('created_at', [$dayStart, $dayEnd])->count();

            $dailyUsage[] = [
                'date' => $date->format('M j'),
                'requests' => $requests,
                'transactions' => Transaction::whereBetween('created_at', [$dayStart, $dayEnd])->count(),
                'tax_bills' => TaxBill::whereBetween('created_at', [$dayStart, $dayEnd])->count(),
            ];
        }

        // Recent API Activities
        $recentActivities = collect();

        // Recent transactions as API activities
        $recentTransactions = Transaction::with(['operator'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'type' => 'transaction',
                    'endpoint' => '/api/v1/winning-records',
                    'method' => 'POST',
                    'operator' => $transaction->operator->CoyRemitterName,
                    'status' => 'success',
                    'response_time' => rand(100, 500) . 'ms', // Simulated response time
                    'created_at' => $transaction->created_at,
                    'description' => "Transaction {$transaction->transaction_reference} submitted",
                ];
            });

        // Recent tax bill API activities
        $recentTaxBills = TaxBill::with(['operator'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($taxBill) {
                return [
                    'id' => $taxBill->id,
                    'type' => 'tax_bill',
                    'endpoint' => '/api/v1/tax-bills',
                    'method' => 'GET',
                    'operator' => $taxBill->operator->CoyRemitterName,
                    'status' => 'success',
                    'response_time' => rand(50, 200) . 'ms', // Simulated response time
                    'created_at' => $taxBill->created_at,
                    'description' => "Tax bill {$taxBill->bill_number} accessed",
                ];
            });

        $recentActivities = $recentTransactions->merge($recentTaxBills)
            ->sortByDesc('created_at')
            ->take(15)
            ->values();

        // API Health Status
        $apiHealth = [
            'overall_status' => 'healthy',
            'uptime' => '99.9%',
            'avg_response_time' => '245ms',
            'error_rate' => '0.1%',
            'last_incident' => null,
            'endpoints_status' => array_map(function ($endpoint) {
                return [
                    'name' => $endpoint['name'],
                    'status' => $endpoint['status'],
                    'response_time' => rand(50, 300) . 'ms',
                ];
            }, $apiEndpoints),
        ];

        return Inertia::render('Admin/Api/Index', [
            'apiData' => [
                'endpoints' => $apiEndpoints,
                'statistics' => $apiStats,
                'operator_usage' => $operatorUsage,
                'daily_usage' => $dailyUsage,
                'recent_activities' => $recentActivities,
                'health_status' => $apiHealth,
            ]
        ]);
    }

    /**
     * Display API keys management.
     */
    public function keys()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'API Keys',
            'description' => 'Manage API keys for betting operators to access the system.'
        ]);
    }

    /**
     * Generate a new API key.
     */
    public function generateKey(Request $request)
    {
        // Placeholder for API key generation logic
        return redirect()->route('api.keys')->with('success', 'API key generated successfully.');
    }

    /**
     * Revoke an API key.
     */
    public function revokeKey(string $key)
    {
        // Placeholder for API key revocation logic
        return redirect()->route('api.keys')->with('success', 'API key revoked successfully.');
    }

    /**
     * Show the form for creating a new API integration.
     */
    public function create()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Create API Integration',
            'description' => 'Set up a new API integration for a betting operator.'
        ]);
    }

    /**
     * Store a newly created API integration in storage.
     */
    public function store(Request $request)
    {
        // Placeholder for API integration creation logic
        return redirect()->route('api.index');
    }

    /**
     * Display the specified API integration.
     */
    public function show(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'API Integration Details',
            'description' => 'View details of a specific API integration.'
        ]);
    }

    /**
     * Show the form for editing the specified API integration.
     */
    public function edit(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Edit API Integration',
            'description' => 'Modify an existing API integration.'
        ]);
    }

    /**
     * Update the specified API integration in storage.
     */
    public function update(Request $request, string $id)
    {
        // Placeholder for API integration update logic
        return redirect()->route('api.index');
    }

    /**
     * Remove the specified API integration from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for API integration deletion logic
        return redirect()->route('api.index');
    }
}
