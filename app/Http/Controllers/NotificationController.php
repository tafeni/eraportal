<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class NotificationController extends Controller
{
    /**
     * Display a listing of notifications.
     */
    public function index()
    {
        // Sample notification data for demonstration
        $notifications = [
            [
                'id' => 1,
                'type' => 'success',
                'title' => 'Tax Bill Generated Successfully',
                'message' => 'Tax bill #TB-2025-001 has been generated for Sportybet with total amount of ₦125,000.00',
                'created_at' => Carbon::now()->subMinutes(15),
                'read_at' => null,
                'action_url' => '/tax-bills/1',
                'action_text' => 'View Tax Bill'
            ],
            [
                'id' => 2,
                'type' => 'warning',
                'title' => 'Pending Transaction Validation',
                'message' => '45 transactions are pending validation. Please review and approve to proceed with tax calculation.',
                'created_at' => Carbon::now()->subHours(2),
                'read_at' => null,
                'action_url' => '/transactions?status=pending',
                'action_text' => 'Review Transactions'
            ],
            [
                'id' => 3,
                'type' => 'info',
                'title' => 'Monthly Report Available',
                'message' => 'Your monthly tax collection report for July 2025 is now available for download.',
                'created_at' => Carbon::now()->subHours(6),
                'read_at' => Carbon::now()->subHours(4),
                'action_url' => '/reports/monthly/2025-07',
                'action_text' => 'Download Report'
            ],
            [
                'id' => 4,
                'type' => 'error',
                'title' => 'API Integration Error',
                'message' => 'Failed to sync transaction data from BetKing API. Please check API configuration and retry.',
                'created_at' => Carbon::now()->subHours(8),
                'read_at' => null,
                'action_url' => '/api-management',
                'action_text' => 'Check API Settings'
            ],
            [
                'id' => 5,
                'type' => 'success',
                'title' => 'Operator Registration Approved',
                'message' => 'New operator "Bet9ja Limited" has been successfully registered and activated in the system.',
                'created_at' => Carbon::now()->subDay(),
                'read_at' => Carbon::now()->subHours(20),
                'action_url' => '/operators/5',
                'action_text' => 'View Operator'
            ],
            [
                'id' => 6,
                'type' => 'warning',
                'title' => 'High Volume Alert',
                'message' => 'Unusual high transaction volume detected (2,500+ transactions in the last hour). System performance may be affected.',
                'created_at' => Carbon::now()->subDay()->subHours(2),
                'read_at' => null,
                'action_url' => '/analytics',
                'action_text' => 'View Analytics'
            ],
            [
                'id' => 7,
                'type' => 'info',
                'title' => 'System Maintenance Scheduled',
                'message' => 'Scheduled maintenance on August 25, 2025 from 2:00 AM to 4:00 AM. System will be temporarily unavailable.',
                'created_at' => Carbon::now()->subDays(2),
                'read_at' => Carbon::now()->subDays(2)->addHours(1),
                'action_url' => null,
                'action_text' => null
            ],
            [
                'id' => 8,
                'type' => 'success',
                'title' => 'Backup Completed',
                'message' => 'Daily database backup completed successfully. All data has been securely backed up.',
                'created_at' => Carbon::now()->subDays(3),
                'read_at' => Carbon::now()->subDays(3)->addMinutes(30),
                'action_url' => null,
                'action_text' => null
            ]
        ];

        // Calculate notification statistics
        $stats = [
            'total' => count($notifications),
            'unread' => count(array_filter($notifications, fn($n) => $n['read_at'] === null)),
            'today' => count(array_filter($notifications, fn($n) => $n['created_at']->isToday())),
            'this_week' => count(array_filter($notifications, fn($n) => $n['created_at']->isCurrentWeek()))
        ];

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications,
            'stats' => $stats
        ]);
    }

    /**
     * Show the form for creating a new notification.
     */
    public function create()
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Create Notification',
            'description' => 'Create a new system notification or alert.'
        ]);
    }

    /**
     * Store a newly created notification in storage.
     */
    public function store(Request $request)
    {
        // Placeholder for notification creation logic
        return redirect()->route('notifications.index');
    }

    /**
     * Display the specified notification.
     */
    public function show(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Notification Details',
            'description' => 'View details of a specific notification.'
        ]);
    }

    /**
     * Show the form for editing the specified notification.
     */
    public function edit(string $id)
    {
        return Inertia::render('PlaceholderPage', [
            'title' => 'Edit Notification',
            'description' => 'Modify an existing notification.'
        ]);
    }

    /**
     * Update the specified notification in storage.
     */
    public function update(Request $request, string $id)
    {
        // Placeholder for notification update logic
        return redirect()->route('notifications.index');
    }

    /**
     * Remove the specified notification from storage.
     */
    public function destroy(string $id)
    {
        // Placeholder for notification deletion logic
        return redirect()->route('notifications.index');
    }

    /**
     * Mark a notification as read.
     */
    public function markAsRead(string $id)
    {
        // In a real implementation, this would update the database
        // For now, just redirect back with a success message
        return redirect()->route('notifications.index')->with('success', 'Notification marked as read');
    }
}
