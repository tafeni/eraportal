<?php
require_once 'vendor/autoload.php';

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\Operator;

echo "Checking operators in database:\n";
echo "Operators count: " . Operator::count() . "\n";

$operators = Operator::select('id', 'CoyRemitterName as name')->get();
echo "Operators data with correct column:\n";
foreach ($operators as $operator) {
    echo "ID: {$operator->id}, Name: {$operator->name}\n";
}
