<?php

namespace App\Http\Controllers;

use App\Models\AgencyCode;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AgencyCodeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $agencyCodes = AgencyCode::orderBy('code')->paginate(10);
        
        return Inertia::render('Settings/AgencyCodes/Index', [
            'agencyCodes' => $agencyCodes
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Settings/AgencyCodes/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:agency_codes,code',
            'description' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        AgencyCode::create($validated);

        return redirect()->route('agency-codes.index')
            ->with('success', 'Agency code created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(AgencyCode $agencyCode)
    {
        return Inertia::render('Settings/AgencyCodes/Show', [
            'agencyCode' => $agencyCode
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AgencyCode $agencyCode)
    {
        return Inertia::render('Settings/AgencyCodes/Edit', [
            'agencyCode' => $agencyCode
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AgencyCode $agencyCode)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:agency_codes,code,' . $agencyCode->id,
            'description' => 'required|string|max:255',
            'is_active' => 'boolean'
        ]);

        $agencyCode->update($validated);

        return redirect()->route('agency-codes.index')
            ->with('success', 'Agency code updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AgencyCode $agencyCode)
    {
        $agencyCode->delete();

        return redirect()->route('agency-codes.index')
            ->with('success', 'Agency code deleted successfully.');
    }
}
