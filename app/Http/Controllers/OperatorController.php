<?php

namespace App\Http\Controllers;

use App\Models\Operator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class OperatorController extends Controller
{
    /**
     * Display a listing of the operators.
     */
    public function index(Request $request)
    {
        $operators = Operator::query()
            ->when($request->search, function ($query, $search) {
                $query->where('CoyRemitterName', 'like', "%{$search}%")
                    ->orWhere('rc_number', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->orderBy($request->sort ?? 'created_at', $request->direction ?? 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Operators/Index', [
            'operators' => $operators,
            'filters' => $request->only(['search', 'status', 'sort', 'direction']),
        ]);
    }

    /**
     * Show the form for creating a new operator.
     */
    public function create()
    {
        return Inertia::render('Operators/Create');
    }

    /**
     * Store a newly created operator in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'CoyRemitterName' => 'required|string|max:255',
            'rc_number' => 'required|string|max:255|unique:operators',
            'address' => 'nullable|string',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:operators',
            'phone' => 'nullable|string|max:20',
            'status' => 'required|in:active,inactive,suspended',
            'registration_date' => 'required|date',
        ]);

        Operator::create($validated);

        return redirect()->route('operators.index')
            ->with('success', 'Operator created successfully.');
    }

    /**
     * Display the specified operator.
     */
    public function show(Operator $operator)
    {
        $operator->load([
            'taxBills' => function ($query) {
                $query->orderBy('created_at', 'desc')->take(5);
            },
            'transactions' => function ($query) {
                $query->orderBy('transaction_date', 'desc')->take(10);
            },
        ]);

        // Calculate total tax paid
        $totalTaxPaid = $operator->transactions()->sum('tax_amount');

        // Calculate compliance rate
        $totalBills = $operator->taxBills()->count();
        $paidBills = $operator->taxBills()->where('status', 'paid')->count();
        $complianceRate = $totalBills > 0 ? round(($paidBills / $totalBills) * 100) : 0;

        return Inertia::render('Operators/Show', [
            'operator' => $operator,
            'stats' => [
                'totalTaxPaid' => number_format($totalTaxPaid, 2),
                'complianceRate' => $complianceRate,
                'totalBills' => $totalBills,
                'paidBills' => $paidBills,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified operator.
     */
    public function edit(Operator $operator)
    {
        return Inertia::render('Operators/Edit', [
            'operator' => $operator,
        ]);
    }

    /**
     * Update the specified operator in storage.
     */
    public function update(Request $request, Operator $operator)
    {
        $validated = $request->validate([
            'CoyRemitterName' => 'required|string|max:255|unique:operators,CoyRemitterName,' . $operator->id,
            'rc_number' => 'required|string|max:255|unique:operators,rc_number,' . $operator->id,
            'address' => 'nullable|string',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:operators,email,' . $operator->id,
            'phone' => 'nullable|string|max:20',
            'status' => 'required|in:active,inactive,suspended',
            'registration_date' => 'required|date',
        ]);

        $operator->update($validated);

        return redirect()->route('operators.index')
            ->with('success', 'Operator updated successfully.');
    }

    /**
     * Remove the specified operator from storage.
     */
    public function destroy(Operator $operator)
    {
        $operator->delete();

        return redirect()->route('operators.index')
            ->with('success', 'Operator deleted successfully.');
    }
}
