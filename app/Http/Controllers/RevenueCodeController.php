<?php

namespace App\Http\Controllers;

use App\Models\RevenueCode;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RevenueCodeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $revenueCodes = RevenueCode::orderBy('code')->paginate(10);
        
        return Inertia::render('Settings/RevenueCodes/Index', [
            'revenueCodes' => $revenueCodes
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Settings/RevenueCodes/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:revenue_codes,code',
            'description' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        RevenueCode::create($validated);

        return redirect()->route('revenue-codes.index')
            ->with('success', 'Revenue code created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(RevenueCode $revenueCode)
    {
        return Inertia::render('Settings/RevenueCodes/Show', [
            'revenueCode' => $revenueCode
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(RevenueCode $revenueCode)
    {
        return Inertia::render('Settings/RevenueCodes/Edit', [
            'revenueCode' => $revenueCode
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, RevenueCode $revenueCode)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:revenue_codes,code,' . $revenueCode->id,
            'description' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        $revenueCode->update($validated);

        return redirect()->route('revenue-codes.index')
            ->with('success', 'Revenue code updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(RevenueCode $revenueCode)
    {
        $revenueCode->delete();

        return redirect()->route('revenue-codes.index')
            ->with('success', 'Revenue code deleted successfully.');
    }
}
