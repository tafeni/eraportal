<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use App\Models\TaxBill;
use App\Models\Taxpayer;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    /**
     * Display the dashboard with analytics data.
     */
    public function index()
    {
        try {
            // Get total tax collected
            $totalTaxCollected = Transaction::sum('tax_amount') ?? 0;
            
            // Get registered operators count
            $operatorsCount = Operator::count() ?? 0;
            
            // Get active taxpayers count
            $taxpayersCount = Taxpayer::where('status', 'active')->count() ?? 0;
            
            // Calculate compliance rate (paid bills / total bills)
            $totalBills = TaxBill::count() ?? 0;
            $paidBills = TaxBill::where('status', 'paid')->count() ?? 0;
            $complianceRate = $totalBills > 0 ? round(($paidBills / $totalBills) * 100) : 0;
            
            // Get recent transactions
            $recentTransactions = Transaction::with(['operator', 'taxpayer'])
                ->orderBy('transaction_date', 'desc')
                ->take(5)
                ->get() ?? collect([]);
            
            // Get top operators by tax amount
            $topOperators = Operator::withSum('transactions', 'tax_amount')
                ->orderByDesc('transactions_sum_tax_amount')
                ->take(5)
                ->get() ?? collect([]);
            
            // Monthly tax collection for the chart
            try {
                $monthlyCollection = Transaction::selectRaw('EXTRACT(MONTH FROM transaction_date) as month, SUM(tax_amount) as total')
                    ->whereYear('transaction_date', date('Y'))
                    ->groupBy('month')
                    ->orderBy('month')
                    ->get()
                    ->keyBy('month')
                    ->map(function ($item) {
                        return $item->total;
                    });
                
                // Fill in missing months with zero
                for ($i = 1; $i <= 12; $i++) {
                    if (!isset($monthlyCollection[$i])) {
                        $monthlyCollection[$i] = 0;
                    }
                }
                
                // Sort by month
                $monthlyCollectionArray = $monthlyCollection->toArray();
                ksort($monthlyCollectionArray);
                $monthlyCollection = collect($monthlyCollectionArray);
            } catch (\Exception $e) {
                Log::error('Error generating monthly collection data: ' . $e->getMessage());
                $monthlyCollection = collect([
                    1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0,
                    7 => 0, 8 => 0, 9 => 0, 10 => 0, 11 => 0, 12 => 0
                ]);
            }
            
            return Inertia::render('Dashboard', [
                'stats' => [
                    'totalTaxCollected' => number_format($totalTaxCollected, 2),
                    'operatorsCount' => $operatorsCount,
                    'taxpayersCount' => $taxpayersCount,
                    'complianceRate' => $complianceRate . '%',
                ],
                'recentTransactions' => $recentTransactions,
                'topOperators' => $topOperators,
                'monthlyCollection' => $monthlyCollection,
            ]);
        } catch (\Exception $e) {
            Log::error('Dashboard error: ' . $e->getMessage());
            
            // Return a basic dashboard with empty data
            return Inertia::render('Dashboard', [
                'stats' => [
                    'totalTaxCollected' => '0.00',
                    'operatorsCount' => 0,
                    'taxpayersCount' => 0,
                    'complianceRate' => '0%',
                ],
                'recentTransactions' => [],
                'topOperators' => [],
                'monthlyCollection' => collect([
                    1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0, 6 => 0,
                    7 => 0, 8 => 0, 9 => 0, 10 => 0, 11 => 0, 12 => 0
                ]),
            ]);
        }
    }
}
