<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Models\ExternalPayment;
use App\Models\Operator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class ExternalPaymentController extends Controller
{
    /**
     * Display the external payment interface.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        // Get external payments with pagination and filtering
        $gateway = $request->input('gateway', 'all');
        $search = $request->input('search', '');

        $query = ExternalPayment::with(['user'])
            ->where('operator_id', $operator->id)
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($gateway !== 'all') {
            $query->where('payment_gateway', $gateway);
        }

        if ($search) {
            $query->where('bill_reference', 'like', '%' . $search . '%');
        }

        $externalPayments = $query->paginate(20);

        // Calculate statistics
        $stats = [
            'total_payments' => ExternalPayment::where('operator_id', $operator->id)->count(),
            'pending_payments' => ExternalPayment::where('operator_id', $operator->id)->where('status', 'pending')->count(),
            'completed_payments' => ExternalPayment::where('operator_id', $operator->id)->where('status', 'completed')->count(),
            'total_amount' => ExternalPayment::where('operator_id', $operator->id)->where('status', 'completed')->sum('amount'),
        ];

        return Inertia::render('Operator/ExternalPayments/Index', [
            'externalPayments' => $externalPayments,
            'stats' => $stats,
            'filters' => [
                'gateway' => $gateway,
                'search' => $search,
            ],
            'operator' => $operator,
        ]);
    }

    /**
     * Show the form for creating a new external payment.
     */
    public function create()
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        return Inertia::render('Operator/ExternalPayments/Create', [
            'operator' => $operator,
        ]);
    }

    /**
     * Store a new external payment and redirect to gateway.
     */
    public function store(Request $request)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        // Validate request
        $validator = Validator::make($request->all(), [
            'bill_reference' => ['required', 'string', 'max:255', 'unique:external_payments,bill_reference'],
            'payment_gateway' => ['required', 'in:techpay,etranzact,upperlink'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        try {
            // Create external payment record
            $externalPayment = ExternalPayment::create([
                'operator_id' => $operator->id,
                'user_id' => $user->id,
                'bill_reference' => $request->bill_reference,
                'payment_gateway' => $request->payment_gateway,
                'amount' => $request->amount,
                'description' => $request->description,
                'status' => 'pending',
                'metadata' => [
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ],
            ]);

            // Mark as processing
            $externalPayment->markAsProcessing();

            // Log the external payment initiation
            Log::info('External payment initiated', [
                'external_payment_id' => $externalPayment->id,
                'operator_id' => $operator->id,
                'user_id' => $user->id,
                'bill_reference' => $externalPayment->bill_reference,
                'payment_gateway' => $externalPayment->payment_gateway,
                'amount' => $externalPayment->amount,
                'timestamp' => now(),
            ]);

            // Return the gateway URL for frontend to open in new tab
            return response()->json([
                'success' => true,
                'message' => 'External payment record created successfully',
                'gateway_url' => $externalPayment->getGatewayUrl(),
                'external_payment_id' => $externalPayment->id,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to create external payment', [
                'operator_id' => $operator->id,
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()->withErrors([
                'error' => 'Failed to create external payment. Please try again.'
            ])->withInput();
        }
    }

    /**
     * Display the specified external payment.
     */
    public function show($id)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        // Get external payment
        $externalPayment = ExternalPayment::with(['user', 'operator'])
            ->where('id', $id)
            ->where('operator_id', $operator->id)
            ->firstOrFail();

        return Inertia::render('Operator/ExternalPayments/Show', [
            'externalPayment' => $externalPayment,
            'operator' => $operator,
        ]);
    }

    /**
     * Update the status of an external payment.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();
        
        // Load parent relationship for staff users
        if ($user->role === 'staff') {
            $user->load('parent');
        }
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can access this resource.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        // Get external payment
        $externalPayment = ExternalPayment::where('id', $id)
            ->where('operator_id', $operator->id)
            ->firstOrFail();

        // Validate request
        $validator = Validator::make($request->all(), [
            'status' => ['required', 'in:completed,failed'],
            'gateway_response' => ['nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator);
        }

        try {
            if ($request->status === 'completed') {
                $externalPayment->markAsCompleted($request->gateway_response);
            } else {
                $externalPayment->markAsFailed($request->gateway_response);
            }

            Log::info('External payment status updated', [
                'external_payment_id' => $externalPayment->id,
                'operator_id' => $operator->id,
                'user_id' => $user->id,
                'new_status' => $request->status,
                'timestamp' => now(),
            ]);

            return back()->with('success', 'Payment status updated successfully');

        } catch (\Exception $e) {
            Log::error('Failed to update external payment status', [
                'external_payment_id' => $externalPayment->id,
                'error' => $e->getMessage(),
            ]);

            return back()->withErrors([
                'error' => 'Failed to update payment status. Please try again.'
            ]);
        }
    }

    /**
     * Delete external payment
     */
    public function destroy($id)
    {
        $user = Auth::user();
        
        // Check if user is an operator OR operator staff
        $isOperator = $user->isOperator();
        $isOperatorStaff = $user->role === 'staff' && $user->parent && $user->parent->role === 'operator';
        
        if (!$isOperator && !$isOperatorStaff) {
            abort(403, 'Access denied. Only operators and operator staff can delete payments.');
        }

        // Get operator record
        if ($isOperator) {
            $operator = $user->operator;
        } else {
            $operator = $user->parent->operator;
        }

        if (!$operator) {
            abort(404, 'Operator record not found.');
        }

        try {
            // Get external payment and ensure it belongs to this operator
            $externalPayment = ExternalPayment::where('id', $id)
                ->where('operator_id', $operator->id)
                ->firstOrFail();

            // Log the deletion
            Log::info('External payment deleted', [
                'external_payment_id' => $externalPayment->id,
                'bill_reference' => $externalPayment->bill_reference,
                'operator_id' => $operator->id,
                'user_id' => $user->id,
                'timestamp' => now(),
            ]);

            // Delete the payment
            $externalPayment->delete();

            return redirect()
                ->route('operator.external-payments.index')
                ->with('success', 'Payment deleted successfully');

        } catch (\Exception $e) {
            Log::error('Failed to delete external payment', [
                'external_payment_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return back()->withErrors([
                'error' => 'Failed to delete payment. Please try again.'
            ]);
        }
    }
}
