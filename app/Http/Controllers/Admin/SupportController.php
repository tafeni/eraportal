<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SupportTicket;
use App\Models\User;
use App\Models\Operator;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class SupportController extends Controller
{
    /**
     * Display admin support dashboard with all tickets
     */
    public function index(Request $request)
    {
        $query = SupportTicket::with(['operator', 'assignedTo'])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('assigned_to')) {
            $query->where('assigned_to', $request->assigned_to);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('ticket_number', 'like', "%{$search}%");
            });
        }

        $tickets = $query->paginate(20);

        // Get statistics
        $stats = [
            'total_tickets' => SupportTicket::count(),
            'open_tickets' => SupportTicket::where('status', 'open')->count(),
            'in_progress_tickets' => SupportTicket::where('status', 'in_progress')->count(),
            'resolved_tickets' => SupportTicket::where('status', 'resolved')->count(),
            'urgent_tickets' => SupportTicket::where('priority', 'urgent')->count(),
            'avg_response_time' => $this->calculateAverageResponseTime(),
        ];

        // Get admin users for assignment
        $adminUsers = User::where('role', 'admin')->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Support/Index', [
            'tickets' => $tickets,
            'stats' => $stats,
            'adminUsers' => $adminUsers,
            'filters' => $request->only(['status', 'priority', 'category', 'assigned_to', 'search']),
        ]);
    }

    /**
     * Show specific ticket details
     */
    public function show(SupportTicket $ticket)
    {
        $ticket->load(['operator', 'assignedTo', 'responses.user', 'attachments']);

        // Mark as viewed by admin if not already
        if (!$ticket->admin_viewed_at) {
            $ticket->update(['admin_viewed_at' => now()]);
        }

        // Get admin users for assignment
        $adminUsers = User::where('role', 'admin')->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Support/Show', [
            'ticket' => $ticket,
            'adminUsers' => $adminUsers,
        ]);
    }

    /**
     * Update ticket status, priority, or assignment
     */
    public function update(Request $request, SupportTicket $ticket)
    {
        $request->validate([
            'status' => 'sometimes|in:open,in_progress,resolved,closed',
            'priority' => 'sometimes|in:low,medium,high,urgent',
            'assigned_to' => 'sometimes|nullable|exists:users,id',
        ]);

        $oldStatus = $ticket->status;
        $oldAssignedTo = $ticket->assigned_to;

        $ticket->update($request->only(['status', 'priority', 'assigned_to']));

        // Add system response for status changes
        if ($request->has('status') && $request->status !== $oldStatus) {
            $this->addSystemResponse($ticket, "Status changed from {$oldStatus} to {$request->status}");
            
            if ($request->status === 'resolved') {
                $ticket->update(['resolved_at' => now()]);
            }
        }

        // Add system response for assignment changes
        if ($request->has('assigned_to') && $request->assigned_to !== $oldAssignedTo) {
            $assignedUser = $request->assigned_to ? User::find($request->assigned_to)->name : 'Unassigned';
            $oldAssignedUser = $oldAssignedTo ? User::find($oldAssignedTo)->name : 'Unassigned';
            $this->addSystemResponse($ticket, "Ticket reassigned from {$oldAssignedUser} to {$assignedUser}");
        }

        return back()->with('success', 'Ticket updated successfully');
    }

    /**
     * Add response to ticket
     */
    public function addResponse(Request $request, SupportTicket $ticket)
    {
        $request->validate([
            'message' => 'required|string|max:5000',
            'internal_note' => 'boolean',
        ]);

        $response = $ticket->responses()->create([
            'user_id' => Auth::id(),
            'message' => $request->message,
            'is_internal' => $request->boolean('internal_note', false),
        ]);

        // Update ticket status to in_progress if it was open
        if ($ticket->status === 'open') {
            $ticket->update(['status' => 'in_progress']);
        }

        // Update last response time
        $ticket->update(['last_response_at' => now()]);

        return back()->with('success', 'Response added successfully');
    }

    /**
     * Bulk update tickets
     */
    public function bulkUpdate(Request $request)
    {
        $request->validate([
            'ticket_ids' => 'required|array',
            'ticket_ids.*' => 'exists:support_tickets,id',
            'action' => 'required|in:assign,status,priority,delete',
            'value' => 'required_unless:action,delete',
        ]);

        $tickets = SupportTicket::whereIn('id', $request->ticket_ids);

        switch ($request->action) {
            case 'assign':
                $tickets->update(['assigned_to' => $request->value]);
                $message = 'Tickets assigned successfully';
                break;
            case 'status':
                $tickets->update(['status' => $request->value]);
                $message = 'Ticket status updated successfully';
                break;
            case 'priority':
                $tickets->update(['priority' => $request->value]);
                $message = 'Ticket priority updated successfully';
                break;
            case 'delete':
                $tickets->delete();
                $message = 'Tickets deleted successfully';
                break;
        }

        return back()->with('success', $message);
    }

    /**
     * Export tickets to CSV
     */
    public function export(Request $request)
    {
        $query = SupportTicket::with(['operator', 'assignedTo']);

        // Apply same filters as index
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $tickets = $query->get();

        $csvData = [];
        $csvData[] = [
            'Ticket Number',
            'Subject',
            'Category',
            'Priority',
            'Status',
            'Operator',
            'Assigned To',
            'Created At',
            'Resolved At',
        ];

        foreach ($tickets as $ticket) {
            $csvData[] = [
                $ticket->ticket_number,
                $ticket->subject,
                ucfirst($ticket->category),
                ucfirst($ticket->priority),
                ucfirst($ticket->status),
                $ticket->operator->CoyRemitterName ?? $ticket->operator->name ?? 'N/A',
                $ticket->assignedTo->name ?? 'Unassigned',
                $ticket->created_at->format('Y-m-d H:i:s'),
                $ticket->resolved_at ? $ticket->resolved_at->format('Y-m-d H:i:s') : 'N/A',
            ];
        }

        $filename = 'support_tickets_' . now()->format('Y_m_d_H_i_s') . '.csv';
        $filePath = 'exports/' . $filename;
        $fullPath = storage_path('app/' . $filePath);

        // Create exports directory if it doesn't exist
        $exportDir = storage_path('app/exports');
        if (!file_exists($exportDir)) {
            mkdir($exportDir, 0755, true);
        }

        $handle = fopen($fullPath, 'w');
        if ($handle === false) {
            return back()->with('error', 'Failed to create export file. Please try again.');
        }

        foreach ($csvData as $row) {
            fputcsv($handle, $row);
        }
        fclose($handle);

        return response()->download($fullPath)->deleteFileAfterSend();
    }

    /**
     * Get support analytics
     */
    public function analytics()
    {
        $analytics = [
            'tickets_by_status' => SupportTicket::select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->get(),
            'tickets_by_priority' => SupportTicket::select('priority', DB::raw('count(*) as count'))
                ->groupBy('priority')
                ->get(),
            'tickets_by_category' => SupportTicket::select('category', DB::raw('count(*) as count'))
                ->groupBy('category')
                ->get(),
            'tickets_by_month' => $this->getTicketsByMonth(),
            'resolution_times' => $this->getResolutionTimeStats(),
            'top_operators' => SupportTicket::select('operator_id', DB::raw('count(*) as ticket_count'))
                ->with('operator:id,CoyRemitterName')
                ->groupBy('operator_id')
                ->orderBy('ticket_count', 'desc')
                ->limit(10)
                ->get(),
        ];

        return Inertia::render('Admin/Support/Analytics', [
            'analytics' => $analytics,
        ]);
    }

    /**
     * Calculate average response time
     */
    private function calculateAverageResponseTime()
    {
        $tickets = SupportTicket::whereNotNull('last_response_at')
            ->where('created_at', '>=', now()->subMonth())
            ->get();

        if ($tickets->isEmpty()) {
            return '0 hours';
        }

        $totalHours = 0;
        foreach ($tickets as $ticket) {
            $responseTime = $ticket->created_at->diffInHours($ticket->last_response_at);
            $totalHours += $responseTime;
        }

        $averageHours = round($totalHours / $tickets->count(), 1);
        return $averageHours . ' hours';
    }

    /**
     * Get resolution time statistics
     */
    private function getResolutionTimeStats()
    {
        $resolvedTickets = SupportTicket::whereNotNull('resolved_at')
            ->where('created_at', '>=', now()->subMonth())
            ->get();

        if ($resolvedTickets->isEmpty()) {
            return [
                'average' => '0 hours',
                'median' => '0 hours',
                'fastest' => '0 hours',
                'slowest' => '0 hours',
            ];
        }

        $resolutionTimes = [];
        foreach ($resolvedTickets as $ticket) {
            $resolutionTimes[] = $ticket->created_at->diffInHours($ticket->resolved_at);
        }

        sort($resolutionTimes);
        $count = count($resolutionTimes);

        return [
            'average' => round(array_sum($resolutionTimes) / $count, 1) . ' hours',
            'median' => ($count % 2 === 0 
                ? ($resolutionTimes[$count/2 - 1] + $resolutionTimes[$count/2]) / 2 
                : $resolutionTimes[floor($count/2)]) . ' hours',
            'fastest' => min($resolutionTimes) . ' hours',
            'slowest' => max($resolutionTimes) . ' hours',
        ];
    }

    /**
     * Add system response to ticket
     */
    private function addSystemResponse(SupportTicket $ticket, string $message)
    {
        $ticket->responses()->create([
            'user_id' => Auth::id(),
            'message' => $message,
            'is_internal' => true,
            'is_system' => true,
        ]);
    }

    /**
     * Get tickets by month with database-agnostic date formatting
     */
    private function getTicketsByMonth()
    {
        $driver = DB::connection()->getDriverName();
        
        if ($driver === 'pgsql') {
            // PostgreSQL syntax
            return SupportTicket::selectRaw('
                EXTRACT(YEAR FROM created_at) || \'-\' || 
                LPAD(EXTRACT(MONTH FROM created_at)::text, 2, \'0\') as month,
                count(*) as count
            ')
                ->where('created_at', '>=', now()->subYear())
                ->groupBy(DB::raw('EXTRACT(YEAR FROM created_at), EXTRACT(MONTH FROM created_at)'))
                ->orderBy(DB::raw('EXTRACT(YEAR FROM created_at), EXTRACT(MONTH FROM created_at)'))
                ->get();
        } else {
            // MySQL syntax
            return SupportTicket::select(
                DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                DB::raw('count(*) as count')
            )
                ->where('created_at', '>=', now()->subYear())
                ->groupBy('month')
                ->orderBy('month')
                ->get();
        }
    }
}
