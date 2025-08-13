<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use App\Models\TaxBill;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TaxBillController extends Controller
{
    /**
     * Display a listing of the tax bills.
     */
    public function index(Request $request)
    {
        try {
            // Check if TaxBill model exists and has the required table
            if (!class_exists('App\Models\TaxBill') || !DB::getSchemaBuilder()->hasTable('tax_bills')) {
                Log::warning('Tax bills table does not exist');
                return Inertia::render('PlaceholderPage', [
                    'title' => 'Tax Bill Generation',
                    'description' => 'Generate and manage tax bills for betting operators. This feature is currently under development.'
                ]);
            }

            $taxBills = TaxBill::with('operator')
                ->when($request->search, function ($query, $search) {
                    $query->where('bill_reference', 'like', "%{$search}%")
                        ->orWhereHas('operator', function ($q) use ($search) {
                            $q->where('CoyRemitterName', 'like', "%{$search}%");
                        });
                })
                ->when($request->status, function ($query, $status) {
                    $query->where('status', $status);
                })
                ->when($request->operator_id, function ($query, $operatorId) {
                    $query->where('operator_id', $operatorId);
                })
                ->orderBy($request->sort ?? 'created_at', $request->direction ?? 'desc')
                ->paginate(10)
                ->withQueryString();

            $operators = Operator::select('id', 'CoyRemitterName')->orderBy('CoyRemitterName')->get();

            return Inertia::render('TaxBills/Index', [
                'taxBills' => $taxBills,
                'operators' => $operators,
                'filters' => $request->only(['search', 'status', 'operator_id', 'sort', 'direction']),
            ]);
        } catch (\Exception $e) {
            Log::error('Error loading tax bills: ' . $e->getMessage());
            
            // Always fallback to placeholder page if there's an error
            return Inertia::render('PlaceholderPage', [
                'title' => 'Tax Bill Generation',
                'description' => 'Generate and manage tax bills for betting operators. Error: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Show the form for generating a new tax bill.
     */
    public function create()
    {
        $operators = Operator::select('id', 'CoyRemitterName')->orderBy('CoyRemitterName')->get();
        
        return Inertia::render('TaxBills/Create', [
            'operators' => $operators,
        ]);
    }

    /**
     * Generate a new tax bill based on transactions.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'operator_id' => 'required|exists:operators,id',
            'period_start' => 'required|date',
            'period_end' => 'required|date|after_or_equal:period_start',
            'due_date' => 'required|date|after_or_equal:period_end',
        ]);

        // Check if there are any unbilled transactions for this period
        $transactions = Transaction::where('operator_id', $validated['operator_id'])
            ->whereBetween('transaction_date', [$validated['period_start'], $validated['period_end']])
            ->whereNull('tax_bill_id')
            ->get();

        if ($transactions->isEmpty()) {
            return redirect()->back()->with('error', 'No unbilled transactions found for this period.');
        }

        // Calculate total tax amount
        $totalAmount = $transactions->sum('tax_amount');

        // Generate a unique bill reference
        $billReference = $this->generateBillReference();

        // Create the tax bill
        $taxBill = TaxBill::create([
            'operator_id' => $validated['operator_id'],
            'bill_reference' => $billReference,
            'period_start' => $validated['period_start'],
            'period_end' => $validated['period_end'],
            'total_amount' => $totalAmount,
            'status' => 'pending',
            'due_date' => $validated['due_date'],
        ]);

        // Associate transactions with this bill
        Transaction::whereIn('id', $transactions->pluck('id'))
            ->update(['tax_bill_id' => $taxBill->id]);

        return redirect()->route('tax-bills.show', $taxBill)
            ->with('success', 'Tax bill generated successfully.');
    }

    /**
     * Display the specified tax bill.
     */
    public function show(TaxBill $taxBill)
    {
        $taxBill->load([
            'operator',
            'transactions' => function ($query) {
                $query->with('taxpayer')->orderBy('transaction_date', 'desc');
            },
        ]);

        return Inertia::render('TaxBills/Show', [
            'taxBill' => $taxBill,
        ]);
    }

    /**
     * Update the status of the specified tax bill.
     */
    public function update(Request $request, TaxBill $taxBill)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,paid,overdue,cancelled',
            'payment_date' => 'required_if:status,paid|nullable|date',
            'payment_reference' => 'required_if:status,paid|nullable|string|max:255',
        ]);

        $taxBill->update($validated);

        return redirect()->route('tax-bills.show', $taxBill)
            ->with('success', 'Tax bill updated successfully.');
    }

    /**
     * Generate a PDF for the specified tax bill.
     */
    public function generatePdf(TaxBill $taxBill)
    {
        $taxBill->load(['operator', 'transactions.taxpayer']);

        // PDF generation logic would go here
        // For now, we'll just return a view

        return Inertia::render('TaxBills/Pdf', [
            'taxBill' => $taxBill,
        ]);
    }

    /**
     * Show the form for querying unbilled transactions.
     */
    public function query()
    {
        $operators = Operator::select('id', 'CoyRemitterName')->orderBy('CoyRemitterName')->get();
        
        return Inertia::render('TaxBills/Query', [
            'operators' => $operators,
        ]);
    }

    /**
     * Get unbilled transactions for the specified operator and period.
     */
    public function getUnbilledTransactions(Request $request)
    {
        $validated = $request->validate([
            'operator_id' => 'required|exists:operators,id',
            'period_start' => 'required|date',
            'period_end' => 'required|date|after_or_equal:period_start',
        ]);

        $transactions = Transaction::with('taxpayer')
            ->where('operator_id', $validated['operator_id'])
            ->whereBetween('transaction_date', [$validated['period_start'], $validated['period_end']])
            ->whereNull('tax_bill_id')
            ->orderBy('transaction_date', 'desc')
            ->get();

        $totalTaxAmount = $transactions->sum('tax_amount');

        return response()->json([
            'transactions' => $transactions,
            'totalTaxAmount' => $totalTaxAmount,
            'count' => $transactions->count(),
        ]);
    }

    /**
     * Generate a unique bill reference.
     */
    private function generateBillReference(): string
    {
        $prefix = 'BILL';
        $year = date('Y');
        $month = date('m');
        $randomString = strtoupper(Str::random(6));
        
        $billReference = "{$prefix}-{$year}{$month}-{$randomString}";
        
        // Check if the bill reference already exists
        while (TaxBill::where('bill_reference', $billReference)->exists()) {
            $randomString = strtoupper(Str::random(6));
            $billReference = "{$prefix}-{$year}{$month}-{$randomString}";
        }
        
        return $billReference;
    }
}
