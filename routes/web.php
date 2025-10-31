<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OperatorController;
use App\Http\Controllers\TaxpayerController;
use App\Http\Controllers\TaxBillController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TaxController;
use App\Http\Controllers\AuditController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\RevenueCodeController;
use App\Http\Controllers\AgencyCodeController;
use App\Http\Controllers\Admin\AnalyticsController;
use App\Http\Controllers\ApiController;
use App\Http\Controllers\Operator\SupportController;
use App\Http\Controllers\Admin\SupportController as AdminSupportController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Operator\DashboardController as OperatorDashboardController;
use App\Http\Controllers\Operator\TransactionController as OperatorTransactionController;
use App\Http\Controllers\Operator\TaxBillController as OperatorTaxBillController;
use App\Http\Controllers\Operator\TaxpayerController as OperatorTaxpayerController;
use App\Http\Controllers\Operator\ProfileController as OperatorProfileController;
use App\Http\Controllers\Operator\ReportController as OperatorReportController;
use App\Http\Controllers\Operator\ExternalPaymentController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\ImpersonationController;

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

Route::post('/login', [App\Http\Controllers\Auth\CustomLoginController::class, 'login'])->name('login.post');

Route::post('/logout', [App\Http\Controllers\Auth\CustomLoginController::class, 'logout'])->name('logout');

// Registration Routes
Route::get('/register', [App\Http\Controllers\Auth\RegisterController::class, 'showRegistrationForm'])
    ->middleware('guest')
    ->name('register');

Route::post('/register', [App\Http\Controllers\Auth\RegisterController::class, 'register'])
    ->middleware('guest')
    ->name('register.post');

// Password Reset Routes
Route::get('/forgot-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'showLinkRequestForm'])
    ->middleware('guest')
    ->name('password.request');

Route::post('/forgot-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'sendResetLinkEmail'])
    ->middleware('guest')
    ->name('password.email');

Route::get('/reset-password/{token}', [App\Http\Controllers\Auth\PasswordResetController::class, 'showResetForm'])
    ->middleware('guest')
    ->name('password.reset');

Route::post('/reset-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'reset'])
    ->middleware('guest')
    ->name('password.update');

// Protected routes
Route::middleware(['auth'])->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Support - Role-based routing
    Route::get('/support', function () {
        $user = auth()->user();
        
        // Redirect admin/superadmin users to admin support management
        if ($user && ($user->role === 'admin' || $user->role === 'superadmin')) {
            return redirect()->route('admin.support.index');
        }
        
        // Redirect operator users to operator support interface
        if ($user && $user->role === 'operator') {
            return redirect()->route('operator.support.index');
        }
        
        // Default fallback to operator support for other roles
        return redirect()->route('operator.support.index');
    })->name('support');

    // User Management - Removed old resource route to prevent conflicts with new UserManagementController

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
        Route::get('/query', [TaxBillController::class, 'query'])->name('tax-bills.query');
        Route::post('/query', [TaxBillController::class, 'getUnbilledTransactions'])->name('tax-bills.query.post');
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
        Route::get('/', [ReportsController::class, 'index'])->name('reports.index');
        Route::get('/generate', [ReportsController::class, 'generate'])->name('reports.generate');
        Route::get('/download/{report}', [ReportsController::class, 'download'])->name('reports.download');
    });

    // Notifications and Alerts
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index'])->name('notifications.index');
        Route::get('/{notification}', [NotificationController::class, 'show'])->name('notifications.show');
        Route::put('/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    });

    // Settings Management
    Route::prefix('settings')->group(function () {
        Route::get('/', [SettingController::class, 'index'])->name('settings.index');
        Route::post('/', [SettingController::class, 'update'])->name('settings.update');
    });

    // Revenue Codes Management
    Route::resource('revenue-codes', RevenueCodeController::class);

    // Agency Codes Management
    Route::resource('agency-codes', AgencyCodeController::class);

    // Data Analytics
    Route::prefix('analytics')->group(function () {
        Route::get('/', [AnalyticsController::class, 'index'])->name('analytics.index');
        Route::get('/export', [AnalyticsController::class, 'export'])->name('analytics.export');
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

    // Admin Support Management - Protected for admin/superadmin only
    Route::middleware(['role:superadmin|admin'])->prefix('admin/support')->group(function () {
        Route::get('/', [AdminSupportController::class, 'index'])->name('admin.support.index');
        Route::get('/analytics', [AdminSupportController::class, 'analytics'])->name('admin.support.analytics');
        Route::get('/export', [AdminSupportController::class, 'export'])->name('admin.support.export');
        Route::get('/{ticket}', [AdminSupportController::class, 'show'])->name('admin.support.show');
        Route::put('/{ticket}', [AdminSupportController::class, 'update'])->name('admin.support.update');
        Route::post('/{ticket}/response', [AdminSupportController::class, 'addResponse'])->name('admin.support.add-response');
        Route::post('/bulk-update', [AdminSupportController::class, 'bulkUpdate'])->name('admin.support.bulk-update');
    });


    // User profile routes
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::get('/profile/edit', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');

    // Simple /users route for professional user management interface
    Route::middleware(['role:superadmin|admin|operator'])->group(function () {
        Route::get('/users', [UserManagementController::class, 'index'])->name('users.index');
    });

    // Role-based User Management Routes
    Route::middleware(['role:superadmin|admin|operator'])->group(function () {
        Route::prefix('admin/users')->name('admin.users.')->group(function () {
            Route::get('/', [UserManagementController::class, 'index'])->name('index');
            Route::get('/create', [UserManagementController::class, 'create'])->name('create');
            Route::post('/', [UserManagementController::class, 'store'])->name('store');
            Route::get('/{user}', [UserManagementController::class, 'show'])->name('show');
            Route::get('/{user}/edit', [UserManagementController::class, 'edit'])->name('edit');
            Route::put('/{user}', [UserManagementController::class, 'update'])->name('update');
            Route::delete('/{user}', [UserManagementController::class, 'destroy'])->name('destroy');
            Route::patch('/{user}/toggle-status', [UserManagementController::class, 'toggleStatus'])->name('toggle-status');
        });
    });

    // Impersonation Routes
    Route::middleware(['role:superadmin|admin|operator'])->group(function () {
        Route::prefix('impersonation')->name('impersonation.')->group(function () {
            Route::post('/start/{user}', [ImpersonationController::class, 'start'])->name('start');
            Route::post('/stop', [ImpersonationController::class, 'stop'])->name('stop');
            Route::get('/status', [ImpersonationController::class, 'status'])->name('status');
            Route::get('/available', [ImpersonationController::class, 'available'])->name('available');
            Route::get('/history', [ImpersonationController::class, 'history'])->name('history');
            Route::get('/validate/{user}', [ImpersonationController::class, 'validatePermission'])->name('validate');
        });
    });
});

// Simple debug route
Route::get('/debug', function () {
    return Inertia::render('Debug');
});


// Temporary debug route
Route::get('/debug-auth', function () {
    if (auth()->check()) {
        $user = auth()->user();
        return response()->json([
            'authenticated' => true,
            'user' => $user,
            'isOperator' => $user->isOperator(),
            'operator' => $user->operator,
            'role' => $user->role,
            'operator_id' => $user->operator_id,
        ]);
    } else {
        return response()->json([
            'authenticated' => false,
            'message' => 'User not logged in'
        ]);
    }
});


// Operator-specific routes
Route::middleware(['auth', 'operator'])->group(function () {
    Route::get('/operator/dashboard', [OperatorDashboardController::class, 'index'])->name('operator.dashboard');
    // Export dashboard data (CSV)
    Route::get('/operator/dashboard/export', [OperatorDashboardController::class, 'exportReport'])->name('operator.dashboard.export');

    // Taxpayers
    Route::get('/operator/taxpayers', [OperatorTaxpayerController::class, 'index'])->name('operator.taxpayers.index');
    Route::get('/operator/taxpayers/export', [OperatorTaxpayerController::class, 'export'])->name('operator.taxpayers.export');
    Route::get('/operator/taxpayers/{taxpayer}/edit', [OperatorTaxpayerController::class, 'edit'])->name('operator.taxpayers.edit');
    Route::put('/operator/taxpayers/{taxpayer}', [OperatorTaxpayerController::class, 'update'])->name('operator.taxpayers.update');
    Route::get('/operator/taxpayers/{taxpayer}', [OperatorTaxpayerController::class, 'show'])->name('operator.taxpayers.show');

    // Transactions
    Route::get('/operator/transactions', [OperatorTransactionController::class, 'index'])->name('operator.transactions.index');
    Route::get('/operator/transactions/{taxpayer}', [OperatorTransactionController::class, 'showTaxpayerTransactions'])->name('operator.transactions.taxpayer');
    Route::get('/operator/transactions/{taxpayer}/export', [OperatorTransactionController::class, 'exportTaxpayerTransactions'])->name('operator.transactions.taxpayer.export');
    Route::get('/operator/transactions/transaction/{transaction}', [OperatorTransactionController::class, 'show'])->name('operator.transactions.show');
    Route::post('/operator/transactions/bulk-upload', [OperatorTransactionController::class, 'bulkUpload'])->name('operator.transactions.bulk-upload');
    Route::post('/operator/transactions/validate-taxpayer', [OperatorTransactionController::class, 'validateTaxpayer'])->name('operator.transactions.validate-taxpayer');
    Route::post('/operator/transactions/register-payerid', [OperatorTransactionController::class, 'registerPayerId'])->name('operator.transactions.register-payerid');
    Route::post('/operator/transactions/submit-wht', [OperatorTransactionController::class, 'submitWithholdingTax'])->name('operator.transactions.submit-wht');

    // Tax Bills
    Route::get('/operator/tax-bills', [OperatorTaxBillController::class, 'index'])->name('operator.tax-bills.index');
    Route::get('/operator/tax-bills/create', [OperatorTaxBillController::class, 'create'])->name('operator.tax-bills.create');
    Route::post('/operator/tax-bills', [OperatorTaxBillController::class, 'store'])->name('operator.tax-bills.store');
    // Upload transaction records for billing (CSV)
    Route::post('/operator/tax-bills/upload-transactions', [OperatorTaxBillController::class, 'uploadTransactions'])->name('operator.tax-bills.upload-transactions');
    // Download CSV template for transaction import
    Route::get('/operator/tax-bills/download-template', [OperatorTaxBillController::class, 'downloadSampleCsv'])->name('operator.tax-bills.download-template');
    Route::post('/operator/tax-bills/file-withholding', [OperatorTaxBillController::class, 'fileWithholdingTax'])->name('operator.tax-bills.file-withholding');
    Route::get('/operator/tax-bills/payment-reference', [OperatorTaxBillController::class, 'paymentReference'])->name('operator.tax-bills.payment-reference');
    Route::get('/operator/tax-bills/{taxBill}', [OperatorTaxBillController::class, 'show'])->name('operator.tax-bills.show');
    Route::post('/operator/tax-bills/{taxBill}/repair', [OperatorTaxBillController::class, 'repairTaxBillTransactions'])->name('operator.tax-bills.repair');
    Route::get('/operator/tax-bills/{taxBill}/download', [OperatorTaxBillController::class, 'downloadTaxBill'])->name('operator.tax-bills.download');
    Route::get('/operator/tax-bills/{taxBill}/payment-gateway', [OperatorTaxBillController::class, 'paymentGateway'])->name('operator.tax-bills.payment-gateway');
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
    Route::get('/operator/reports/monthly-summary', [OperatorReportController::class, 'monthlySummary'])->name('operator.reports.monthly-summary');
    Route::get('/operator/reports/tax-compliance', [OperatorReportController::class, 'taxCompliance'])->name('operator.reports.tax-compliance');
    Route::get('/operator/reports/annual-overview', [OperatorReportController::class, 'annualOverview'])->name('operator.reports.annual-overview');

    // Support
    Route::get('/operator/support', [SupportController::class, 'index'])->name('operator.support.index');
    Route::get('/operator/support/tickets/create', [SupportController::class, 'create'])->name('operator.support.tickets.create');
    Route::post('/operator/support/tickets', [SupportController::class, 'store'])->name('operator.support.tickets.store');
    Route::get('/operator/support/tickets/{ticket}', [SupportController::class, 'show'])->name('operator.support.tickets.show');
    Route::post('/operator/support/tickets/{ticket}/response', [SupportController::class, 'addResponse'])->name('operator.support.tickets.add-response');
    Route::get('/operator/support/attachments/{attachment}/download', [SupportController::class, 'downloadAttachment'])->name('operator.support.attachments.download');

    // External Payments
    Route::get('/operator/external-payments', [ExternalPaymentController::class, 'index'])->name('operator.external-payments.index');
    Route::get('/operator/external-payments/create', [ExternalPaymentController::class, 'create'])->name('operator.external-payments.create');
    Route::post('/operator/external-payments', [ExternalPaymentController::class, 'store'])->name('operator.external-payments.store');
    Route::get('/operator/external-payments/{id}', [ExternalPaymentController::class, 'show'])->name('operator.external-payments.show');
    Route::post('/operator/external-payments/{id}/update-status', [ExternalPaymentController::class, 'updateStatus'])->name('operator.external-payments.update-status');
    Route::delete('/operator/external-payments/{id}', [ExternalPaymentController::class, 'destroy'])->name('operator.external-payments.destroy');
});
