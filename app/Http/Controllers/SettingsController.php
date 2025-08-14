<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingsController extends Controller
{
    /**
     * Display the settings page.
     *
     * @return \Inertia\Response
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
     * Update the settings.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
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
}
