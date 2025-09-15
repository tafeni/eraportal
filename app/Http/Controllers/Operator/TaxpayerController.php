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
     * Display a listing of taxpayers for the operator with advanced filtering.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Get taxpayers associated with this operator through transactions
        $taxpayers = Taxpayer::query()
            ->whereHas('transactions', function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            })
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('tax_id', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%")
                      ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->when($request->tax_id_filter, function ($query, $filter) {
                if ($filter === 'with_tax_id') {
                    $query->whereNotNull('tax_id')->where('tax_id', '!=', '');
                } elseif ($filter === 'without_tax_id') {
                    $query->where(function ($q) {
                        $q->whereNull('tax_id')->orWhere('tax_id', '');
                    });
                }
            })
            ->when($request->name, function ($query, $name) {
                $query->where(function ($q) use ($name) {
                    $q->where('first_name', 'like', "%{$name}%")
                      ->orWhere('last_name', 'like', "%{$name}%");
                });
            })
            ->when($request->email, function ($query, $email) {
                $query->where('email', 'like', "%{$email}%");
            })
            ->when($request->phone, function ($query, $phone) {
                $query->where('phone', 'like', "%{$phone}%");
            })
            ->when($request->address, function ($query, $address) {
                $query->where('address', 'like', "%{$address}%");
            })
            ->when($request->tax_id, function ($query, $taxId) {
                $query->where('tax_id', 'like', "%{$taxId}%");
            })
            ->when($request->date_from, function ($query, $dateFrom) {
                $query->where('registration_date', '>=', $dateFrom);
            })
            ->when($request->date_to, function ($query, $dateTo) {
                $query->where('registration_date', '<=', $dateTo);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->withCount(['transactions' => function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            }])
            ->with(['transactions' => function ($query) use ($operator) {
                $query->where('operator_id', $operator->id)
                      ->selectRaw('taxpayer_id, SUM(winning_amount) as total_winnings, SUM(tax_amount) as total_tax, COUNT(*) as transaction_count')
                      ->groupBy('taxpayer_id');
            }])
            ->orderBy($request->sort ?? 'registration_date', $request->direction ?? 'desc')
            ->paginate(15)
            ->withQueryString();

        // Calculate summary statistics
        $stats = [
            'total_taxpayers' => Taxpayer::whereHas('transactions', function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            })->count(),
            'with_tax_id' => Taxpayer::whereHas('transactions', function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            })->whereNotNull('tax_id')->where('tax_id', '!=', '')->count(),
            'without_tax_id' => Taxpayer::whereHas('transactions', function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            })->where(function ($q) {
                $q->whereNull('tax_id')->orWhere('tax_id', '');
            })->count(),
        ];

        return Inertia::render('Operator/Taxpayers/Index', [
            'taxpayers' => $taxpayers,
            'filters' => $request->only([
                'search', 'tax_id_filter', 'name', 'email', 'phone', 'address', 
                'tax_id', 'date_from', 'date_to', 'status', 'sort', 'direction'
            ]),
            'stats' => $stats,
            'operator' => $operator
        ]);
    }

    /**
     * Display the specified taxpayer.
     */
    public function show(Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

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

    /**
     * Export taxpayers to CSV
     */
    public function export(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Validate and sanitize sort parameters
        $allowedSortFields = [
            'registration_date', 'first_name', 'last_name', 'tax_id', 
            'email', 'phone', 'address', 'status', 'created_at', 'updated_at'
        ];
        $sortField = $request->get('sort', 'registration_date');
        $sortDirection = $request->get('direction', 'desc');

        // Sanitize sort field - if invalid, use default
        if (!in_array($sortField, $allowedSortFields) || !is_string($sortField)) {
            $sortField = 'registration_date';
        }

        // Sanitize direction - if invalid, use default
        if (!in_array(strtolower($sortDirection), ['asc', 'desc']) || !is_string($sortDirection)) {
            $sortDirection = 'desc';
        }

        // Get taxpayers with the same filtering logic as the index method
        $taxpayers = Taxpayer::query()
            ->whereHas('transactions', function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            })
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                      ->orWhere('last_name', 'like', "%{$search}%")
                      ->orWhere('tax_id', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%")
                      ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->when($request->tax_id_filter, function ($query, $filter) {
                if ($filter === 'with_tax_id') {
                    $query->whereNotNull('tax_id')->where('tax_id', '!=', '');
                } elseif ($filter === 'without_tax_id') {
                    $query->where(function ($q) {
                        $q->whereNull('tax_id')->orWhere('tax_id', '');
                    });
                }
            })
            ->when($request->name, function ($query, $name) {
                $query->where(function ($q) use ($name) {
                    $q->where('first_name', 'like', "%{$name}%")
                      ->orWhere('last_name', 'like', "%{$name}%");
                });
            })
            ->when($request->email, function ($query, $email) {
                $query->where('email', 'like', "%{$email}%");
            })
            ->when($request->phone, function ($query, $phone) {
                $query->where('phone', 'like', "%{$phone}%");
            })
            ->when($request->address, function ($query, $address) {
                $query->where('address', 'like', "%{$address}%");
            })
            ->when($request->tax_id, function ($query, $taxId) {
                $query->where('tax_id', 'like', "%{$taxId}%");
            })
            ->when($request->date_from, function ($query, $dateFrom) {
                $query->where('registration_date', '>=', $dateFrom);
            })
            ->when($request->date_to, function ($query, $dateTo) {
                $query->where('registration_date', '<=', $dateTo);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->with(['transactions' => function ($query) use ($operator) {
                $query->where('operator_id', $operator->id);
            }])
            ->orderBy($sortField, $sortDirection)
            ->get();

        // Prepare CSV headers
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="taxpayers_export_' . date('Y-m-d_H-i-s') . '.csv"',
        ];

        // Create CSV content
        $callback = function() use ($taxpayers, $operator, $request) {
            $file = fopen('php://output', 'w');

            // Add header information
            fputcsv($file, ['Taxpayers Export Report']);
            fputcsv($file, ['Generated on:', date('Y-m-d H:i:s')]);
            fputcsv($file, ['Operator:', $operator->CoyRemitterName]);
            fputcsv($file, ['Total Taxpayers:', $taxpayers->count()]);
            fputcsv($file, []);

            // Add applied filters information
            if ($request->hasAny(['search', 'tax_id_filter', 'name', 'email', 'phone', 'address', 'tax_id', 'date_from', 'date_to', 'status'])) {
                fputcsv($file, ['APPLIED FILTERS:']);
                if ($request->search) fputcsv($file, ['Search:', $request->search]);
                if ($request->tax_id_filter) fputcsv($file, ['Tax ID Filter:', $request->tax_id_filter]);
                if ($request->name) fputcsv($file, ['Name:', $request->name]);
                if ($request->email) fputcsv($file, ['Email:', $request->email]);
                if ($request->phone) fputcsv($file, ['Phone:', $request->phone]);
                if ($request->address) fputcsv($file, ['Address:', $request->address]);
                if ($request->tax_id) fputcsv($file, ['Tax ID:', $request->tax_id]);
                if ($request->date_from) fputcsv($file, ['Date From:', $request->date_from]);
                if ($request->date_to) fputcsv($file, ['Date To:', $request->date_to]);
                if ($request->status) fputcsv($file, ['Status:', $request->status]);
                fputcsv($file, []);
            }

            // Add column headers
            fputcsv($file, [
                'Taxpayer ID',
                'First Name',
                'Middle Name',
                'Last Name',
                'Tax ID',
                'Email',
                'Phone',
                'Address',
                'Registration Date',
                'Status',
                'Total Transactions',
                'Total Winnings (NGN)',
                'Total Bets (NGN)',
                'Total Tax (NGN)',
                'Last Transaction Date'
            ]);

            // Add taxpayer data
            foreach ($taxpayers as $taxpayer) {
                $transactions = $taxpayer->transactions;
                $totalTransactions = $transactions->count();
                $totalWinnings = $transactions->sum('winning_amount');
                $totalBets = $transactions->sum('bet_amount');
                $totalTax = $transactions->sum('tax_amount');
                $lastTransactionDate = $transactions->max('transaction_date');

                fputcsv($file, [
                    $taxpayer->id,
                    $taxpayer->first_name,
                    $taxpayer->middle_name,
                    $taxpayer->last_name,
                    $taxpayer->tax_id ?: 'Not Assigned',
                    $taxpayer->email ?: 'N/A',
                    $taxpayer->phone ?: 'N/A',
                    $taxpayer->address ?: 'N/A',
                    $taxpayer->registration_date ? date('Y-m-d', strtotime($taxpayer->registration_date)) : 'N/A',
                    $taxpayer->status ?: 'active',
                    $totalTransactions,
                    number_format($totalWinnings, 2),
                    number_format($totalBets, 2),
                    number_format($totalTax, 2),
                    $lastTransactionDate ? date('Y-m-d', strtotime($lastTransactionDate)) : 'N/A'
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Show the form for editing the specified taxpayer.
     */
    public function edit(Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Verify that this taxpayer has transactions with this operator
        $hasTransactions = $taxpayer->transactions()
            ->where('operator_id', $operator->id)
            ->exists();

        if (!$hasTransactions) {
            abort(404, 'Taxpayer not found or not associated with your operator.');
        }

        return Inertia::render('Operator/Taxpayers/Edit', [
            'taxpayer' => $taxpayer,
            'operator' => $operator
        ]);
    }

    /**
     * Update the specified taxpayer in storage.
     */
    public function update(Request $request, Taxpayer $taxpayer)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff (staff with operator parent)
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record - for operator staff, use their parent's operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        // Verify that this taxpayer has transactions with this operator
        $hasTransactions = $taxpayer->transactions()
            ->where('operator_id', $operator->id)
            ->exists();

        if (!$hasTransactions) {
            abort(404, 'Taxpayer not found or not associated with your operator.');
        }

        // Validate the request
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255|unique:taxpayers,email,' . $taxpayer->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'tax_id' => 'nullable|string|max:50|unique:taxpayers,tax_id,' . $taxpayer->id,
            'bvn' => 'nullable|string|max:11',
            'nin' => 'nullable|string|max:11',
            'gender' => 'nullable|in:male,female',
            'occupation' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date',
            'local_government' => 'nullable|string|max:255',
            'preferred_tax_office' => 'nullable|string|max:255',
            'is_public_servant' => 'boolean',
            'status' => 'nullable|in:active,inactive,suspended'
        ]);

        // Update the taxpayer
        $taxpayer->update($validated);

        return redirect()
            ->route('operator.taxpayers.index')
            ->with('success', 'Taxpayer updated successfully.');
    }

}
