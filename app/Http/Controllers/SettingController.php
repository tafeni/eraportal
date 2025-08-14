<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingController extends Controller
{
    /**
     * Display the settings page.
     */
    public function index()
    {
        // Get all settings or initialize defaults if they don't exist
        $revenueCode = Setting::getValue('revenue_code', '');
        $revenueDescription = Setting::getValue('revenue_code_description', '');
        $agencyCode = Setting::getValue('agency_code', '');
        $agencyDescription = Setting::getValue('agency_code_description', '');

        return Inertia::render('Settings/Index', [
            'settings' => [
                'revenue_code' => $revenueCode,
                'revenue_code_description' => $revenueDescription,
                'agency_code' => $agencyCode,
                'agency_code_description' => $agencyDescription,
            ]
        ]);
    }

    /**
     * Update system settings.
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'revenue_code' => 'nullable|string|max:255',
            'revenue_code_description' => 'nullable|string|max:255',
            'agency_code' => 'nullable|string|max:255',
            'agency_code_description' => 'nullable|string|max:255',
        ]);

        // Update settings
        Setting::setValue('revenue_code', $validated['revenue_code'], 'Revenue Code');
        Setting::setValue('revenue_code_description', $validated['revenue_code_description'], 'Revenue Code Description');
        Setting::setValue('agency_code', $validated['agency_code'], 'Agency Code');
        Setting::setValue('agency_code_description', $validated['agency_code_description'], 'Agency Code Description');

        return redirect()->route('settings.index')->with('success', 'Settings updated successfully.');
    }

    /**
     * Show the form for creating a new setting.
     */
    public function create()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Create Setting',
            'description' => 'Add a new system setting.'
        ]);
    }

    /**
     * Store a newly created setting in storage.
     */
    public function store(Request $request)
    {
        // Placeholder for setting creation logic
        return redirect()->route('settings.index');
    }

    /**
     * Display the specified setting.
     */
    public function show(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Setting Details',
            'description' => 'View details of a specific setting.'
        ]);
    }

    /**
     * Show the form for editing the specified setting.
     */
    public function edit(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Edit Setting',
            'description' => 'Modify an existing system setting.'
        ]);
    }

    /**
     * Remove the specified setting from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for setting deletion logic
        return redirect()->route('settings.index');
    }
}
