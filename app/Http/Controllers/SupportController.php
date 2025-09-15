<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class SupportController extends Controller
{
    /**
     * Display the support dashboard.
     */
    public function index()
    {
        // Get support data for the dashboard
        $supportData = [
            'overview' => [
                'total_tickets' => 45,
                'open_tickets' => 12,
                'resolved_tickets' => 28,
                'pending_tickets' => 5,
                'avg_response_time' => '2.5 hours',
                'satisfaction_rate' => '94%'
            ],
            'recent_tickets' => [
                [
                    'id' => 'TKT-001',
                    'subject' => 'Tax calculation issue',
                    'status' => 'open',
                    'priority' => 'high',
                    'created_at' => now()->subHours(2)->toISOString(),
                    'user_name' => 'John Doe'
                ],
                [
                    'id' => 'TKT-002',
                    'subject' => 'Login problems',
                    'status' => 'resolved',
                    'priority' => 'medium',
                    'created_at' => now()->subHours(5)->toISOString(),
                    'user_name' => 'Jane Smith'
                ],
                [
                    'id' => 'TKT-003',
                    'subject' => 'Report generation error',
                    'status' => 'pending',
                    'priority' => 'low',
                    'created_at' => now()->subHours(8)->toISOString(),
                    'user_name' => 'Mike Johnson'
                ]
            ],
            'knowledge_base' => [
                [
                    'title' => 'How to generate tax reports',
                    'category' => 'Reports',
                    'views' => 245,
                    'helpful_votes' => 38
                ],
                [
                    'title' => 'Troubleshooting login issues',
                    'category' => 'Authentication',
                    'views' => 189,
                    'helpful_votes' => 42
                ],
                [
                    'title' => 'Understanding tax calculations',
                    'category' => 'Tax Management',
                    'views' => 156,
                    'helpful_votes' => 29
                ]
            ]
        ];

        return Inertia::render('Support/Index', [
            'supportData' => $supportData
        ]);
    }

    /**
     * Show the form for creating a new support ticket.
     */
    public function create()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Create Support Ticket',
            'description' => 'Submit a new support request or issue.'
        ]);
    }

    /**
     * Store a newly created support ticket in storage.
     */
    public function store(Request $request)
    {
        // Placeholder for support ticket creation logic
        return redirect()->route('support.index')->with('success', 'Support ticket created successfully.');
    }

    /**
     * Display the specified support ticket.
     */
    public function show(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Support Ticket Details',
            'description' => 'View details and responses for a specific support ticket.'
        ]);
    }

    /**
     * Show the form for editing the specified support ticket.
     */
    public function edit(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Edit Support Ticket',
            'description' => 'Update an existing support ticket.'
        ]);
    }

    /**
     * Update the specified support ticket in storage.
     */
    public function update(Request $request, string $id)
    {
        // Placeholder for support ticket update logic
        return redirect()->route('support.index');
    }

    /**
     * Remove the specified support ticket from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for support ticket deletion logic
        return redirect()->route('support.index');
    }
}
