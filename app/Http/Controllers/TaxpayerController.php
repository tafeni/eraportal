<?php

namespace App\Http\Controllers;

use App\Models\Taxpayer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TaxpayerController extends Controller
{
    /**
     * Display a listing of the taxpayers.
     */
    public function index(Request $request)
    {
        try {
            // Check if Taxpayer model exists and has the required table
            if (!class_exists('App\Models\Taxpayer') || !DB::getSchemaBuilder()->hasTable('taxpayers')) {
                Log::warning('Taxpayers table does not exist');
                return Inertia::render('PlaceholderPage', [
                    'title' => 'Taxpayer Management',
                    'description' => 'Register and manage taxpayer IDs for betting customers. This feature is currently under development.'
                ]);
            }

            $taxpayers = Taxpayer::query()
                ->when($request->search, function ($query, $search) {
                    $query->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('tax_id', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })
                ->when($request->status, function ($query, $status) {
                    $query->where('status', $status);
                })
                ->orderBy($request->sort ?? 'created_at', $request->direction ?? 'desc')
                ->paginate(10)
                ->withQueryString();

            return Inertia::render('Taxpayers/Index', [
                'taxpayers' => $taxpayers,
                'filters' => $request->only(['search', 'status', 'sort', 'direction']),
            ]);
        } catch (\Exception $e) {
            Log::error('Error loading taxpayers: ' . $e->getMessage());
            
            // Always fallback to placeholder page if there's an error
            return Inertia::render('PlaceholderPage', [
                'title' => 'Taxpayer Management',
                'description' => 'Register and manage taxpayer IDs for betting customers. Error: ' . $e->getMessage()
            ]);
        }
    }

    /**
     * Show the form for creating a new taxpayer.
     */
    public function create()
    {
        return Inertia::render('Taxpayers/Create');
    }

    /**
     * Store a newly created taxpayer in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'bvn' => 'nullable|string|max:11',
            'nin' => 'nullable|string|max:11',
            'type_of_game' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:taxpayers',
            'gender' => 'nullable|string|in:male,female,other',
            'marital_status' => 'nullable|string|in:single,married,divorced,widowed',
            'business_sector' => 'nullable|string|max:255',
            'is_public_servant' => 'nullable|boolean',
            'occupation' => 'nullable|string|max:255',
            'local_government' => 'nullable|string|max:255',
            'preferred_tax_office' => 'nullable|string|max:255',
            'lcda' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'status' => 'required|in:active,inactive',
            'registration_date' => 'required|date',
        ]);

        // Generate a unique tax ID
        $validated['tax_id'] = $this->generateTaxId();

        Taxpayer::create($validated);

        return redirect()->route('taxpayers.index')
            ->with('success', 'Taxpayer created successfully with Tax ID: ' . $validated['tax_id']);
    }

    /**
     * Display the specified taxpayer.
     */
    public function show(Taxpayer $taxpayer)
    {
        $taxpayer->load([
            'transactions' => function ($query) {
                $query->with('operator')
                    ->orderBy('transaction_date', 'desc')
                    ->take(10);
            },
        ]);

        // Calculate total winnings and tax paid
        $totalWinnings = $taxpayer->transactions()->sum('winning_amount');
        $totalTaxPaid = $taxpayer->transactions()->sum('tax_amount');

        return Inertia::render('Taxpayers/Show', [
            'taxpayer' => $taxpayer,
            'stats' => [
                'totalWinnings' => number_format($totalWinnings, 2),
                'totalTaxPaid' => number_format($totalTaxPaid, 2),
                'transactionsCount' => $taxpayer->transactions()->count(),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified taxpayer.
     */
    public function edit(Taxpayer $taxpayer)
    {
        return Inertia::render('Taxpayers/Edit', [
            'taxpayer' => $taxpayer,
        ]);
    }

    /**
     * Update the specified taxpayer in storage.
     */
    public function update(Request $request, Taxpayer $taxpayer)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'bvn' => 'nullable|string|max:11',
            'nin' => 'nullable|string|max:11',
            'type_of_game' => 'nullable|string|max:255',
            'email' => 'required|email|max:255|unique:taxpayers,email,' . $taxpayer->id,
            'gender' => 'nullable|string|in:male,female,other',
            'marital_status' => 'nullable|string|in:single,married,divorced,widowed',
            'business_sector' => 'nullable|string|max:255',
            'is_public_servant' => 'nullable|boolean',
            'occupation' => 'nullable|string|max:255',
            'local_government' => 'nullable|string|max:255',
            'preferred_tax_office' => 'nullable|string|max:255',
            'lcda' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'status' => 'required|in:active,inactive',
            'registration_date' => 'required|date',
        ]);

        $taxpayer->update($validated);

        return redirect()->route('taxpayers.index')
            ->with('success', 'Taxpayer updated successfully.');
    }

    /**
     * Remove the specified taxpayer from storage.
     */
    public function destroy(Taxpayer $taxpayer)
    {
        $taxpayer->delete();

        return redirect()->route('taxpayers.index')
            ->with('success', 'Taxpayer deleted successfully.');
    }

    /**
     * Generate a unique Tax ID for a taxpayer.
     */
    private function generateTaxId(): string
    {
        $prefix = 'TP';
        $year = date('Y');
        $randomString = strtoupper(Str::random(6));
        
        $taxId = "{$prefix}{$year}{$randomString}";
        
        // Check if the tax ID already exists
        while (Taxpayer::where('tax_id', $taxId)->exists()) {
            $randomString = strtoupper(Str::random(6));
            $taxId = "{$prefix}{$year}{$randomString}";
        }
        
        return $taxId;
    }
}
