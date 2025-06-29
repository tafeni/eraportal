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
    public function index()
    {
        $user = auth()->user();
        $operator = $user->operator;
        
        // Get operator stats
        $totalTransactions = Transaction::where('operator_id', $operator->id)->count();
        $totalWinnings = Transaction::where('operator_id', $operator->id)->sum('winning_amount');
        $totalTaxCollected = Transaction::where('operator_id', $operator->id)->sum('tax_amount');
        $pendingBills = TaxBill::where('operator_id', $operator->id)
            ->where('status', 'pending')
            ->count();
        
        // Get monthly transaction data for charts
        $monthlyData = Transaction::where('operator_id', $operator->id)
            ->whereRaw('EXTRACT(YEAR FROM transaction_date) = ?', [Carbon::now()->year])
            ->selectRaw('EXTRACT(MONTH FROM transaction_date) as month, COUNT(*) as count, SUM(winning_amount) as winnings, SUM(tax_amount) as tax')
            ->groupByRaw('EXTRACT(MONTH FROM transaction_date)')
            ->orderBy('month')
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
                'pendingBills' => $pendingBills
            ],
            'chartData' => $chartData
        ]);
    }

    /**
     * Generate a specific report type.
     */
    public function generate(Request $request)
    {
        $user = Auth::user();
        $operator = $user->operator;
        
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
}
