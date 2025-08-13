<?php

// Load Laravel environment
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

// Import necessary models
use App\Models\Operator;
use App\Models\Taxpayer;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;

// Path to the CSV file
$csvPath = __DIR__ . '/transactions_test_data_new.csv';

echo "Starting CSV import test script...\n";
echo "CSV file: {$csvPath}\n";

if (!file_exists($csvPath)) {
    echo "ERROR: CSV file not found!\n";
    exit(1);
}

// Read the CSV file
$handle = fopen($csvPath, 'r');
$header = fgetcsv($handle);

echo "CSV Headers: " . implode(', ', $header) . "\n";

// Map column indexes
$columnMap = array_flip($header);

// Begin transaction
DB::beginTransaction();

try {
    // Process each row
    $rowNumber = 1; // Start with 1 for header row
    $successCount = 0;
    $errorCount = 0;
    $errors = [];

    while (($row = fgetcsv($handle)) !== false) {
        $rowNumber++;
        
        echo "\n--- Processing Row {$rowNumber} ---\n";
        
        // Skip empty rows
        if (empty(array_filter($row))) {
            echo "Empty row, skipping...\n";
            continue;
        }
        
        // Extract data from the row
        $operatorLicense = $row[$columnMap['rc_number']] ?? ($row[$columnMap['operator_license']] ?? null);
        $taxpayerTaxId = $row[$columnMap['tax_id']] ?? null;
        $transactionReference = $row[$columnMap['transaction_reference']] ?? null;
        $betAmount = $row[$columnMap['bet_amount']] ?? null;
        $winningAmount = $row[$columnMap['winning_amount']] ?? null;
        $transactionDate = $row[$columnMap['transaction_date']] ?? null;
        
        // Extract punter details if available
        $punterName = $row[$columnMap['punter_full_name']] ?? null;
        $punterBvn = $row[$columnMap['punter_bvn']] ?? null;
        $punterNin = $row[$columnMap['punter_nin']] ?? null;
        $punterEmail = $row[$columnMap['punter_email']] ?? null;
        $punterPhone = $row[$columnMap['punter_telephone']] ?? null;
        $punterGender = $row[$columnMap['punter_gender']] ?? null;
        $punterAddress = $row[$columnMap['punter_contact_address']] ?? null;
        
        echo "Operator License: {$operatorLicense}\n";
        echo "Tax ID: {$taxpayerTaxId}\n";
        echo "Transaction Reference: {$transactionReference}\n";
        echo "Punter Name: {$punterName}\n";
        
        // Find operator by RC number
        $operator = Operator::where('rc_number', $operatorLicense)->first();
        if (!$operator) {
            echo "ERROR: Operator with RC number {$operatorLicense} not found!\n";
            $errorCount++;
            continue;
        }
        
        echo "Operator found: ID={$operator->id}, Name={$operator->name}\n";
        
        // Split the punter name into first and last name
        $nameParts = explode(' ', $punterName, 2);
        $firstName = $nameParts[0] ?? 'Unknown';
        $lastName = $nameParts[1] ?? '';
        
        // Use current date for registration_date
        $currentDate = now();
        
        try {
            // Find or create taxpayer
            $taxpayer = Taxpayer::firstOrCreate(
                ['tax_id' => $taxpayerTaxId],
                [
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'email' => $punterEmail,
                    'phone' => $punterPhone,
                    'bvn' => $punterBvn,
                    'nin' => $punterNin,
                    'gender' => $punterGender,
                    'address' => $punterAddress,
                    'status' => 'active',
                    'registration_date' => $currentDate,
                ]
            );
            
            echo "Taxpayer: " . ($taxpayer->wasRecentlyCreated ? "Created new" : "Found existing") . 
                 " (ID={$taxpayer->id}, Name={$taxpayer->first_name} {$taxpayer->last_name})\n";
            
            // Associate taxpayer with operator if not already associated
            if (!$operator->taxpayers()->where('taxpayer_id', $taxpayer->id)->exists()) {
                $operator->taxpayers()->attach($taxpayer->id);
                echo "Associated taxpayer with operator\n";
            }
            
            // Create transaction
            $transaction = new Transaction([
                'transaction_reference' => $transactionReference,
                'bet_amount' => $betAmount,
                'winning_amount' => $winningAmount,
                'transaction_date' => $transactionDate,
                'status' => 'pending',
                // Store punter details directly in the transaction
                'punter_full_name' => $punterName,
                'punter_bvn' => $punterBvn,
                'punter_nin' => $punterNin,
                'punter_email' => $punterEmail,
                'punter_telephone' => $punterPhone,
                'punter_gender' => $punterGender,
                'punter_contact_address' => $punterAddress,
            ]);
            
            // Associate with operator and taxpayer
            $transaction->operator()->associate($operator);
            $transaction->taxpayer()->associate($taxpayer);
            
            // Save the transaction
            $transaction->save();
            
            echo "Transaction created: ID={$transaction->id}\n";
            $successCount++;
            
        } catch (\Exception $e) {
            echo "ERROR: " . $e->getMessage() . "\n";
            $errors[] = "Row {$rowNumber}: " . $e->getMessage();
            $errorCount++;
            continue;
        }
    }
    
    echo "\n--- Summary ---\n";
    echo "Total rows processed: " . ($rowNumber - 1) . "\n";
    echo "Successful imports: {$successCount}\n";
    echo "Failed imports: {$errorCount}\n";
    
    if ($errorCount > 0) {
        echo "\nErrors:\n";
        foreach ($errors as $error) {
            echo "- {$error}\n";
        }
    }
    
    // Commit the transaction if there were any successful imports
    if ($successCount > 0) {
        DB::commit();
        echo "\nTransaction committed. Data has been saved to the database.\n";
    } else {
        DB::rollBack();
        echo "\nTransaction rolled back. No data was saved to the database.\n";
    }
    
} catch (\Exception $e) {
    DB::rollBack();
    echo "CRITICAL ERROR: " . $e->getMessage() . "\n";
}

fclose($handle);
echo "\nTest script completed.\n";
