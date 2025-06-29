<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Display operator's transactions with filtering.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            abort(403, 'Access denied.');
        }

        $operator = $user->operator;

        $transactions = Transaction::with(['taxpayer', 'operator'])
            ->where('operator_id', $operator->id)
            ->when($request->search, function ($query, $search) {
                $query->where('transaction_reference', 'like', "%{$search}%")
                    ->orWhere('punter_full_name', 'like', "%{$search}%")
                    ->orWhere('punter_email', 'like', "%{$search}%")
                    ->orWhere('punter_telephone', 'like', "%{$search}%")
                    ->orWhere('punter_bvn', 'like', "%{$search}%")
                    ->orWhere('punter_nin', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->date_from, function ($query, $dateFrom) {
                $query->where('transaction_date', '>=', $dateFrom);
            })
            ->when($request->date_to, function ($query, $dateTo) {
                $query->where('transaction_date', '<=', $dateTo);
            })
            ->when($request->period, function ($query, $period) {
                switch ($period) {
                    case 'today':
                        $query->whereDate('transaction_date', today());
                        break;
                    case 'week':
                        $query->whereBetween('transaction_date', [now()->startOfWeek(), now()->endOfWeek()]);
                        break;
                    case 'month':
                        $query->whereMonth('transaction_date', now()->month)
                              ->whereYear('transaction_date', now()->year);
                        break;
                }
            })
            ->orderBy($request->sort ?? 'transaction_date', $request->direction ?? 'desc')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Operator/Transactions/Index', [
            'transactions' => $transactions,
            'filters' => $request->only(['search', 'status', 'date_from', 'date_to', 'period', 'sort', 'direction']),
            'operator' => $operator,
            'stats' => [
                'total_winnings' => Transaction::where('operator_id', $operator->id)->sum('winning_amount'),
                'total_tax' => Transaction::where('operator_id', $operator->id)->sum('tax_amount'),
                'transaction_count' => Transaction::where('operator_id', $operator->id)->count(),
            ]
        ]);
    }

    /**
     * Show individual transaction details.
     */
    public function show(Transaction $transaction)
    {
        $user = Auth::user();
        
        if (!$user->isOperator() || $transaction->operator_id !== $user->operator->id) {
            abort(403, 'Access denied.');
        }

        $transaction->load(['taxpayer', 'operator']);

        return Inertia::render('Operator/Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }

    /**
     * Validate winner's taxpayer ID using e-tax API.
     */
    public function validateTaxpayer(Request $request)
    {
        $user = Auth::user();
        
        if (!$user->isOperator()) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'nin' => 'required_without_all:bvn,tax_id|string',
            'bvn' => 'required_without_all:nin,tax_id|string', 
            'tax_id' => 'required_without_all:nin,bvn|string',
            'full_name' => 'required|string',
        ]);

        try {
            // Mock e-tax API call (replace with actual integration)
            $response = $this->callEtaxApi($request->only(['nin', 'bvn', 'tax_id', 'full_name']));
            
            if ($response['success']) {
                // Create or update taxpayer record
                $taxpayer = Taxpayer::updateOrCreate(
                    ['tax_id' => $response['data']['tax_id']],
                    [
                        'first_name' => $response['data']['first_name'],
                        'last_name' => $response['data']['last_name'],
                        'email' => $response['data']['email'] ?? null,
                        'phone' => $response['data']['phone'] ?? null,
                        'nin' => $request->nin,
                        'bvn' => $request->bvn,
                        'status' => 'active',
                    ]
                );

                return response()->json([
                    'success' => true,
                    'data' => [
                        'taxpayer' => $taxpayer,
                        'validation_status' => 'verified',
                        'etax_data' => $response['data']
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Taxpayer validation failed',
                'errors' => $response['errors'] ?? []
            ], 422);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'API connection failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mock e-tax API call (replace with actual implementation).
     */
    private function callEtaxApi($data)
    {
        // Mock response - replace with actual e-tax API integration
        return [
            'success' => true,
            'data' => [
                'tax_id' => 'TAX' . strtoupper(substr(md5($data['full_name']), 0, 8)),
                'first_name' => explode(' ', $data['full_name'])[0],
                'last_name' => explode(' ', $data['full_name'], 2)[1] ?? '',
                'email' => strtolower(str_replace(' ', '.', $data['full_name'])) . '@example.com',
                'phone' => '080' . rand(10000000, 99999999),
                'verification_status' => 'verified'
            ]
        ];

        // Actual implementation would be:
        /*
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . config('services.etax.api_key'),
            'Content-Type' => 'application/json',
        ])->post(config('services.etax.base_url') . '/taxpayers/validate', $data);

        return $response->json();
        */
    }
}
