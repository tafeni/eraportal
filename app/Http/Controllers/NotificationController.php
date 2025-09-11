<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use App\Models\Notification;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Display a listing of notifications.
     */
    public function index()
    {
        $user = Auth::user();
        
        // Get notifications for the current user and system-wide notifications
        $notifications = Notification::where(function($query) use ($user) {
            $query->where('user_id', $user->id)
                  ->orWhereNull('user_id'); // System-wide notifications
        })
        ->orderBy('created_at', 'desc')
        ->paginate(20);

        // Calculate notification statistics
        $totalNotifications = Notification::where(function($query) use ($user) {
            $query->where('user_id', $user->id)
                  ->orWhereNull('user_id');
        })->count();

        $unreadNotifications = Notification::where(function($query) use ($user) {
            $query->where('user_id', $user->id)
                  ->orWhereNull('user_id');
        })->unread()->count();

        $todayNotifications = Notification::where(function($query) use ($user) {
            $query->where('user_id', $user->id)
                  ->orWhereNull('user_id');
        })->whereDate('created_at', today())->count();

        $thisWeekNotifications = Notification::where(function($query) use ($user) {
            $query->where('user_id', $user->id)
                  ->orWhereNull('user_id');
        })->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count();

        $stats = [
            'total' => $totalNotifications,
            'unread' => $unreadNotifications,
            'today' => $todayNotifications,
            'this_week' => $thisWeekNotifications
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
        $user = Auth::user();
        
        $notification = Notification::where('id', $id)
            ->where(function($query) use ($user) {
                $query->where('user_id', $user->id)
                      ->orWhereNull('user_id'); // System-wide notifications
            })
            ->firstOrFail();

        $notification->markAsRead();

        return redirect()->route('notifications.index')->with('success', 'Notification marked as read');
    }
}
