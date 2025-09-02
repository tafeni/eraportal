<?php

use App\Http\Controllers\Api\ApiController;
use App\Http\Controllers\Api\DocumentationController;
use App\Http\Controllers\Api\PaymentWebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Public API routes for operators
Route::prefix('v1')->group(function () {
    // API documentation endpoint
    Route::get('/docs', [DocumentationController::class, 'documentation']);
    
    // Submit a winning record with full punter details (auto-creates taxpayers)
    Route::post('/winning-records', [ApiController::class, 'submitWinningRecord']);
    
    // Submit a winning transaction
    Route::post('/transactions', [ApiController::class, 'submitTransaction']);
    
    // Verify a taxpayer ID
    Route::post('/taxpayers/verify', [ApiController::class, 'verifyTaxpayer']);
    
    // Get operator's tax bills
    Route::get('/tax-bills', [ApiController::class, 'getTaxBills']);
    
    // Get transactions for a specific tax bill
    Route::get('/tax-bills/{billReference}/transactions', [ApiController::class, 'getTaxBillTransactions']);
});

// Webhook routes for payment gateway notifications (IRS)
Route::prefix('webhook')->group(function () {
    // Payment notification webhook for IRS
    Route::post('/payment-notification', [PaymentWebhookController::class, 'handlePaymentNotification']);
    
    // Webhook status endpoint
    Route::get('/payment-notification/status', [PaymentWebhookController::class, 'getWebhookStatus']);
});
