<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TaxpayerController extends Controller
{
    /**
     * Display a listing of taxpayers for the operator.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;

        $taxpayers = Taxpayer::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('tax_id', 'like', "%{$search}%");
                });
            })
            ->orderBy($request->sort ?? 'created_at', $request->direction ?? 'desc')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Operator/Taxpayers/Index', [
            'taxpayers' => $taxpayers,
            'filters' => $request->only(['search', 'sort', 'direction']),
            'operator' => $operator
        ]);
    }

    /**
     * Display the specified taxpayer.
     */
    public function show(Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;

        // Load related transactions for this taxpayer
        $transactions = $taxpayer->transactions()
            ->where('operator_id', $operator->id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        // Load related tax bills for this taxpayer
        $taxBills = $taxpayer->taxBills()
            ->where('operator_id', $operator->id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return Inertia::render('Operator/Taxpayers/Show', [
            'taxpayer' => $taxpayer,
            'transactions' => $transactions,
            'taxBills' => $taxBills,
            'operator' => $operator
        ]);
    }
}
