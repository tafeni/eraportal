<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use App\Models\SupportTicket;
use App\Models\SupportTicketAttachment;
use App\Models\Operator;

class SupportController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // Check if user has an operator relationship
        if (!$operator) {
            // If no operator relationship exists, create default data or redirect
            $recentTickets = collect([]);
            $supportStats = [
                'total_tickets' => 0,
                'open_tickets' => 0,
                'resolved_tickets' => 0,
                'avg_response_time' => 'N/A',
            ];
        } else {
            // Get recent support tickets for this operator
            $recentTickets = SupportTicket::where('operator_id', $operator->id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get();

            // Support statistics
            $supportStats = [
                'total_tickets' => SupportTicket::where('operator_id', $operator->id)->count(),
                'open_tickets' => SupportTicket::where('operator_id', $operator->id)->where('status', 'open')->count(),
                'resolved_tickets' => SupportTicket::where('operator_id', $operator->id)->where('status', 'resolved')->count(),
                'avg_response_time' => '2 hours', // This could be calculated from actual data
            ];
        }

        // FAQ data
        $faqs = [
            [
                'category' => 'Tax Bills',
                'question' => 'How do I generate a tax bill for my transactions?',
                'answer' => 'Navigate to the Transactions page, select "Billed" status filter, check the transactions you want to bill, and click "Generate Tax Bill". The system will automatically calculate tax amounts and create consolidated bills.'
            ],
            [
                'category' => 'Withholding Tax',
                'question' => 'What is the WHT schedule upload feature?',
                'answer' => 'The WHT (Withholding Tax) schedule upload allows you to submit selected billed transactions to the government WHT API for compliance reporting. Select billed transactions and click "WHT Schedule Upload" to submit.'
            ],
            [
                'category' => 'Reports',
                'question' => 'How can I access my monthly and annual reports?',
                'answer' => 'Go to the Reports section where you can view Monthly Summary, Tax Compliance, and Annual Overview reports. These provide detailed insights into your tax collection and compliance status.'
            ],
            [
                'category' => 'Payments',
                'question' => 'How do I pay my tax bills?',
                'answer' => 'On the Tax Bills page, click the "Pay Now" button next to any unpaid bill. This will open the payment gateway where you can complete your payment securely.'
            ],
            [
                'category' => 'Account',
                'question' => 'How do I update my operator information?',
                'answer' => 'Visit your Profile section to update your company information, contact details, and other account settings. Make sure to keep your information current for compliance purposes.'
            ],
            [
                'category' => 'Technical',
                'question' => 'What should I do if I encounter an error?',
                'answer' => 'If you encounter any technical issues, please create a support ticket with detailed information about the error, including screenshots if possible. Our technical team will assist you promptly.'
            ]
        ];

        // Quick actions
        $quickActions = [
            [
                'title' => 'Create Support Ticket',
                'description' => 'Report an issue or request assistance',
                'icon' => 'ticket',
                'route' => 'operator.support.tickets.create',
                'color' => 'blue'
            ],
            [
                'title' => 'View Documentation',
                'description' => 'Access user guides and tutorials',
                'icon' => 'book-open',
                'route' => '#',
                'color' => 'green'
            ],
            [
                'title' => 'Contact Support',
                'description' => 'Get in touch with our support team',
                'icon' => 'phone',
                'route' => '#',
                'color' => 'purple'
            ],
            [
                'title' => 'System Status',
                'description' => 'Check current system status',
                'icon' => 'activity',
                'route' => '#',
                'color' => 'orange'
            ]
        ];

        return Inertia::render('Operator/Support/Index', [
            'operator' => $operator,
            'recentTickets' => $recentTickets,
            'supportStats' => $supportStats,
            'faqs' => $faqs,
            'quickActions' => $quickActions
        ]);
    }

    public function create()
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // If no operator relationship, redirect or show error
        if (!$operator) {
            return redirect()->route('operator.support.index')
                ->with('error', 'Operator profile not found. Please contact administrator.');
        }
        
        return Inertia::render('Operator/Support/CreateTicket', [
            'operator' => $operator
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // If no operator relationship, redirect with error
        if (!$operator) {
            return redirect()->route('operator.support.index')
                ->with('error', 'Operator profile not found. Please contact administrator.');
        }
        
        $request->validate([
            'subject' => 'required|string|max:255',
            'category' => 'required|string|in:technical,billing,account,general',
            'priority' => 'required|string|in:low,medium,high,urgent',
            'description' => 'required|string|min:10',
            'attachments.*' => 'nullable|file|max:10240' // 10MB max per file
        ]);

        $ticket = SupportTicket::create([
            'operator_id' => $operator->id,
            'subject' => $request->subject,
            'category' => $request->category,
            'priority' => $request->priority,
            'description' => $request->description,
            'status' => 'open',
            'ticket_number' => 'TKT-' . strtoupper(uniqid())
        ]);

        // Handle file attachments if any
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('support-attachments', 'public');
                $ticket->attachments()->create([
                    'filename' => basename($path),
                    'original_filename' => $file->getClientOriginalName(),
                    'file_path' => $path,
                    'file_size' => $file->getSize(),
                    'mime_type' => $file->getMimeType(),
                    'uploaded_by' => auth()->id()
                ]);
            }
        }

        // Send notification email (optional)
        // Mail::to('support@gtproportal.com')->send(new NewSupportTicket($ticket));

        return redirect()->route('operator.support.tickets.show', $ticket)
            ->with('success', 'Support ticket created successfully. Ticket #' . $ticket->ticket_number);
    }

    public function show(SupportTicket $ticket)
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // If no operator relationship, redirect with error
        if (!$operator) {
            return redirect()->route('operator.support.index')
                ->with('error', 'Operator profile not found. Please contact administrator.');
        }
        
        // Ensure the ticket belongs to the current operator
        if ($ticket->operator_id !== $operator->id) {
            abort(403, 'Unauthorized access to support ticket.');
        }

        $ticket->load(['attachments', 'responses.user']);
        
        // Debug: Log attachment data to understand the structure
        if ($ticket->attachments->count() > 0) {
            \Log::info('Support ticket attachments:', $ticket->attachments->toArray());
        }

        return Inertia::render('Operator/Support/ShowTicket', [
            'ticket' => $ticket,
            'operator' => $operator
        ]);
    }

    public function addResponse(Request $request, SupportTicket $ticket)
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // If no operator relationship, redirect with error
        if (!$operator) {
            return redirect()->route('operator.support.index')
                ->with('error', 'Operator profile not found. Please contact administrator.');
        }
        
        // Ensure the ticket belongs to the current operator
        if ($ticket->operator_id !== $operator->id) {
            abort(403, 'Unauthorized access to support ticket.');
        }

        $request->validate([
            'message' => 'required|string|min:5'
        ]);

        // Create the response
        $response = $ticket->responses()->create([
            'user_id' => $user->id,
            'message' => $request->message,
            'is_admin_response' => false,
            'is_internal' => false,
            'is_system' => false
        ]);

        // Update ticket's last response timestamp
        $ticket->update([
            'last_response_at' => now()
        ]);

        return redirect()->route('operator.support.tickets.show', $ticket)
            ->with('success', 'Response added successfully.');
    }

    public function downloadAttachment(SupportTicketAttachment $attachment)
    {
        $user = Auth::user();
        $operator = $user->operator ?? null;
        
        // If no operator relationship, redirect with error
        if (!$operator) {
            return redirect()->route('operator.support.index')
                ->with('error', 'Operator profile not found. Please contact administrator.');
        }
        
        // Load the support ticket relationship to verify ownership
        $attachment->load('supportTicket');
        
        // Ensure the attachment belongs to a ticket owned by the current operator
        if ($attachment->supportTicket->operator_id !== $operator->id) {
            abort(403, 'Unauthorized access to attachment.');
        }

        // Check if file exists
        if (!Storage::disk('public')->exists($attachment->file_path)) {
            return redirect()->back()->with('error', 'File not found.');
        }

        // Return the file download response
        return Storage::disk('public')->download(
            $attachment->file_path,
            $attachment->original_filename
        );
    }
}
