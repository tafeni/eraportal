<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OperatorController;
use App\Http\Controllers\TaxpayerController;
use App\Http\Controllers\TaxBillController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TaxController;
use App\Http\Controllers\AuditController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\ApiController;
use App\Http\Controllers\SupportController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Operator\DashboardController as OperatorDashboardController;
use App\Http\Controllers\Operator\TransactionController as OperatorTransactionController;
use App\Http\Controllers\Operator\TaxBillController as OperatorTaxBillController;
use App\Http\Controllers\Operator\TaxpayerController as OperatorTaxpayerController;
use App\Http\Controllers\Operator\ProfileController as OperatorProfileController;
use App\Http\Controllers\Operator\ReportController as OperatorReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', function () {
    return redirect()->route('login');
});

// Auth routes
Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

Route::post('/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required'],
    ]);

    if (Auth::attempt($credentials, $request->boolean('remember'))) {
        $request->session()->regenerate();

        // Check user role and redirect accordingly
        $user = Auth::user();
        if ($user->role === 'operator') {
            return redirect()->intended('/operator/dashboard');
        } else {
            return redirect()->intended('/dashboard');
        }
    }

    return back()->withErrors([
        'email' => 'The provided credentials do not match our records.',
    ]);
})->name('login.post');

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();
    return redirect('/');
})->name('logout');

// Protected routes
Route::middleware(['auth'])->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // User Management
    Route::resource('users', UserController::class)->names('users');

    // Tax Management
    Route::prefix('tax')->group(function () {
        Route::get('/', [TaxController::class, 'index'])->name('tax.index');
        Route::get('/create', [TaxController::class, 'create'])->name('tax.create');
        Route::post('/', [TaxController::class, 'store'])->name('tax.store');
        Route::get('/{tax}', [TaxController::class, 'show'])->name('tax.show');
        Route::get('/{tax}/edit', [TaxController::class, 'edit'])->name('tax.edit');
        Route::put('/{tax}', [TaxController::class, 'update'])->name('tax.update');
        Route::delete('/{tax}', [TaxController::class, 'destroy'])->name('tax.destroy');
    });

    // Tax Bill Generation
    Route::prefix('tax-bills')->group(function () {
        Route::get('/', [TaxBillController::class, 'index'])->name('tax-bills.index');
        Route::get('/create', [TaxBillController::class, 'create'])->name('tax-bills.create');
        Route::post('/', [TaxBillController::class, 'store'])->name('tax-bills.store');
        Route::get('/{taxBill}', [TaxBillController::class, 'show'])->name('tax-bills.show');
        Route::get('/{taxBill}/edit', [TaxBillController::class, 'edit'])->name('tax-bills.edit');
        Route::put('/{taxBill}', [TaxBillController::class, 'update'])->name('tax-bills.update');
        Route::get('/{taxBill}/pdf', [TaxBillController::class, 'generatePdf'])->name('tax-bills.pdf');
        Route::get('/{taxBill}/download', [TaxBillController::class, 'download'])->name('tax-bills.download');
        Route::get('/query', [TaxBillController::class, 'query'])->name('tax-bills.query');
        Route::post('/query', [TaxBillController::class, 'getUnbilledTransactions'])->name('tax-bills.query.post');
        Route::get('/{taxBill}/send', [TaxBillController::class, 'send'])->name('tax-bills.send');
        Route::post('/{taxBill}/send', [TaxBillController::class, 'send'])->name('tax-bills.send.post');
    });

    // Tax Payer ID Management
    Route::resource('taxpayers', TaxpayerController::class)->names([
        'index' => 'taxpayers.index',
        'create' => 'taxpayers.create',
        'store' => 'taxpayers.store',
        'show' => 'taxpayers.show',
        'edit' => 'taxpayers.edit',
        'update' => 'taxpayers.update',
        'destroy' => 'taxpayers.destroy',
    ]);

    // Operators (Betting Companies)
    Route::resource('operators', OperatorController::class);

    // Audit and Compliance
    Route::prefix('audit')->group(function () {
        Route::get('/', [AuditController::class, 'index'])->name('audit.index');
        Route::get('/compliance', [AuditController::class, 'compliance'])->name('audit.compliance');
        Route::get('/reports', [AuditController::class, 'reports'])->name('audit.reports');
    });

    // Transactions
    Route::prefix('transactions')->group(function () {
        Route::get('/', [TransactionController::class, 'index'])->name('transactions.index');
        Route::post('/import', [TransactionController::class, 'import'])->name('transactions.import');
        Route::get('/create', [TransactionController::class, 'create'])->name('transactions.create');
        Route::post('/', [TransactionController::class, 'store'])->name('transactions.store');
        Route::get('/{transaction}', [TransactionController::class, 'show'])->name('transactions.show');
        Route::get('/{transaction}/edit', [TransactionController::class, 'edit'])->name('transactions.edit');
        Route::put('/{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
        Route::delete('/{transaction}', [TransactionController::class, 'destroy'])->name('transactions.destroy');
    });

    // Reports
    Route::prefix('reports')->group(function () {
        Route::get('/', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/generate', [ReportController::class, 'generate'])->name('reports.generate');
        Route::get('/download/{report}', [ReportController::class, 'download'])->name('reports.download');
    });

    // Notifications and Alerts
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index'])->name('notifications.index');
        Route::get('/{notification}', [NotificationController::class, 'show'])->name('notifications.show');
        Route::put('/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    });

    // Settings
    Route::prefix('settings')->group(function () {
        Route::get('/', [SettingController::class, 'index'])->name('settings.index');
        Route::put('/update', [SettingController::class, 'update'])->name('settings.update');
    });

    // Data Analytics
    Route::prefix('analytics')->group(function () {
        Route::get('/', [AnalyticsController::class, 'index'])->name('analytics.index');
        Route::get('/revenue', [AnalyticsController::class, 'revenue'])->name('analytics.revenue');
        Route::get('/operators', [AnalyticsController::class, 'operators'])->name('analytics.operators');
        Route::get('/compliance', [AnalyticsController::class, 'compliance'])->name('analytics.compliance');
    });

    // API Management
    Route::prefix('api-management')->group(function () {
        Route::get('/', [ApiController::class, 'index'])->name('api.index');
        Route::get('/keys', [ApiController::class, 'keys'])->name('api.keys');
        Route::post('/keys', [ApiController::class, 'generateKey'])->name('api.keys.generate');
        Route::delete('/keys/{key}', [ApiController::class, 'revokeKey'])->name('api.keys.revoke');
    });

    // Support
    Route::prefix('support')->group(function () {
        Route::get('/', [SupportController::class, 'index'])->name('support.index');
        Route::get('/tickets/create', [SupportController::class, 'create'])->name('support.tickets.create');
        Route::post('/tickets', [SupportController::class, 'store'])->name('support.tickets.store');
        Route::get('/tickets/{ticket}', [SupportController::class, 'show'])->name('support.tickets.show');
    });

    // User profile routes
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::get('/profile/edit', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
});

// Simple debug route
Route::get('/debug', function () {
    return Inertia::render('Debug');
});

// Test route for PDF generation
Route::get('/test-pdf', function () {
    $pdf = PDF::loadView('pdf.tax-bill', [
        'taxBill' => \App\Models\TaxBill::with(['taxpayer', 'transactions'])->first(),
        'taxpayer' => \App\Models\TaxBill::with('taxpayer')->first()->taxpayer,
        'operator' => \App\Models\Operator::first(),
        'transactions' => \App\Models\TaxBill::with('transactions')->first()->transactions
    ]);
    
    return $pdf->download('test-tax-bill.pdf');
});

// Public test route for PDF download
Route::get('/public-test-pdf/{taxBill}', function (\App\Models\TaxBill $taxBill) {
    try {
        // Load relationships
        $taxBill->load(['taxpayer', 'transactions']);
        
        // Get operator details
        $operator = \App\Models\Operator::find($taxBill->operator_id);

        // Get transactions for this tax bill
        $transactions = $taxBill->transactions;
        
        // Generate PDF
        $pdf = PDF::loadView('pdf.tax-bill', [
            'taxBill' => $taxBill,
            'taxpayer' => $taxBill->taxpayer,
            'operator' => $operator,
            'transactions' => $transactions
        ]);

        // Set PDF options
        $pdf->setPaper('A4', 'portrait');
        
        // Generate filename
        $filename = 'tax-bill-' . $taxBill->bill_number . '.pdf';
        
        // Return PDF download with proper headers
        return $pdf->download($filename);
    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Failed to generate PDF: ' . $e->getMessage()
        ], 500);
    }
});

// Test route for authentication check
Route::get('/test-auth', function () {
    if (!auth()->check()) {
        return response()->json(['error' => 'Not authenticated'], 401);
    }
    
    $user = auth()->user();
    
    return response()->json([
        'authenticated' => true,
        'user_id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
        'role' => $user->role,
        'is_operator' => $user->isOperator(),
        'operator_id' => $user->operator_id ?? null,
        'has_operator_relation' => $user->operator()->exists(),
        'operator_status' => $user->operator ? $user->operator->status : null
    ]);
});

// Operator-specific routes
Route::middleware(['auth', 'operator'])->group(function () {
    Route::get('/operator/dashboard', [OperatorDashboardController::class, 'index'])->name('operator.dashboard');
    Route::get('/operator/dashboard/export', [OperatorDashboardController::class, 'exportReport'])->name('operator.dashboard.export');
    
    // Taxpayers
    Route::get('/operator/taxpayers', [OperatorTaxpayerController::class, 'index'])->name('operator.taxpayers.index');
    Route::get('/operator/taxpayers/{taxpayer}', [OperatorTaxpayerController::class, 'show'])->name('operator.taxpayers.show');
    
    // Transactions
    Route::get('/operator/transactions', [OperatorTransactionController::class, 'index'])->name('operator.transactions.index');
    Route::get('/operator/transactions/{transaction}', [OperatorTransactionController::class, 'show'])->name('operator.transactions.show');
    Route::post('/operator/transactions/validate-taxpayer', [OperatorTransactionController::class, 'validateTaxpayer'])->name('operator.transactions.validate-taxpayer');
    
    // Tax Bills
    Route::get('/operator/tax-bills', [OperatorTaxBillController::class, 'index'])->name('operator.tax-bills.index');
    Route::get('/operator/tax-bills/create', [OperatorTaxBillController::class, 'create'])->name('operator.tax-bills.create');
    Route::post('/operator/tax-bills', [OperatorTaxBillController::class, 'store'])->name('operator.tax-bills.store');
    Route::post('/operator/tax-bills/file-withholding', [OperatorTaxBillController::class, 'fileWithholdingTax'])->name('operator.tax-bills.file-withholding');
    Route::get('/operator/tax-bills/payment-reference', [OperatorTaxBillController::class, 'paymentReference'])->name('operator.tax-bills.payment-reference');
    Route::get('/operator/tax-bills/{taxBill}', [OperatorTaxBillController::class, 'show'])->name('operator.tax-bills.show');
    Route::get('/operator/tax-bills/{taxBill}/download', [OperatorTaxBillController::class, 'download'])->name('operator.tax-bills.download');
    Route::get('/operator/tax-bills/{taxBill}/print', [OperatorTaxBillController::class, 'print'])->name('operator.tax-bills.print');
    Route::post('/operator/tax-bills/{taxBill}/send', [OperatorTaxBillController::class, 'send'])->name('operator.tax-bills.send');
    
    // New Tax Bill API endpoints for the new flow
    Route::post('/operator/tax-bills/query-transactions', [OperatorTaxBillController::class, 'queryTransactions'])->name('operator.tax-bills.query-transactions');
    Route::post('/operator/tax-bills/validate-taxpayers', [OperatorTaxBillController::class, 'validateTaxpayers'])->name('operator.tax-bills.validate-taxpayers');
    Route::post('/operator/tax-bills/process-payment', [OperatorTaxBillController::class, 'processPayment'])->name('operator.tax-bills.process-payment');
    
    // Operator Profile
    Route::get('/operator/profile', [OperatorProfileController::class, 'show'])->name('operator.profile.show');
    Route::get('/operator/profile/edit', [OperatorProfileController::class, 'edit'])->name('operator.profile.edit');
    Route::put('/operator/profile', [OperatorProfileController::class, 'update'])->name('operator.profile.update');
    
    // Reports
    Route::get('/operator/reports', [OperatorReportController::class, 'index'])->name('operator.reports.index');
    Route::get('/operator/reports/transactions', [OperatorReportController::class, 'transactions'])->name('operator.reports.transactions');
    Route::get('/operator/reports/tax-bills', [OperatorReportController::class, 'taxBills'])->name('operator.reports.tax-bills');
    Route::post('/operator/reports/generate', [OperatorReportController::class, 'generate'])->name('operator.reports.generate');
    Route::post('/operator/reports/export', [OperatorReportController::class, 'export'])->name('operator.reports.export');
});
