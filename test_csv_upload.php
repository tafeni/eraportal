<?php

require __DIR__.'/vendor/autoload.php';

// Load the .env file
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

// Bootstrap the Laravel application
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Transaction;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;

// Set up the test
echo "Starting CSV upload test...\n";

// Find an operator user to authenticate
$user = User::whereHas('operator')->first();

if (!$user) {
    die("No operator user found. Please create an operator user first.\n");
}

// Login as the operator
Auth::login($user);
echo "Logged in as: " . $user->name . " (ID: " . $user->id . ")\n";

// Count existing transactions
$existingCount = Transaction::where('operator_id', $user->operator->id)->count();
echo "Existing transactions: $existingCount\n";

// Create a controller instance
$controller = new App\Http\Controllers\Operator\TransactionController();

// Create a request with the CSV file
$file = new UploadedFile(
    __DIR__ . '/test_import_enhanced.csv',
    'test_import_enhanced.csv',
    'text/csv',
    null,
    true
);

$request = new Illuminate\Http\Request();
$request->files->set('file', $file);

// Call the bulkUpload method
echo "Uploading CSV file...\n";
$response = $controller->bulkUpload($request);

// Output the response
echo "Response status: " . $response->getStatusCode() . "\n";
echo "Response content: " . $response->getContent() . "\n";

// Count transactions after import
$newCount = Transaction::where('operator_id', $user->operator->id)->count();
echo "Transactions after import: $newCount\n";
echo "New transactions added: " . ($newCount - $existingCount) . "\n";

// Check if punter details were imported correctly
$latestTransactions = Transaction::where('operator_id', $user->operator->id)
    ->orderBy('created_at', 'desc')
    ->take(3)
    ->get();

echo "\nLatest transactions with punter details:\n";
foreach ($latestTransactions as $transaction) {
    echo "Reference: " . $transaction->transaction_reference . "\n";
    echo "Punter Name: " . $transaction->punter_full_name . "\n";
    echo "Punter Email: " . $transaction->punter_email . "\n";
    echo "Punter BVN: " . $transaction->punter_bvn . "\n";
    echo "Punter NIN: " . $transaction->punter_nin . "\n";
    echo "Punter Gender: " . $transaction->punter_gender . "\n";
    echo "Punter Address: " . $transaction->punter_contact_address . "\n";
    echo "-----------------------------------\n";
}

echo "Test completed.\n";
