<?php

namespace Database\Seeders;

use App\Models\Operator;
use App\Models\Taxpayer;
use Illuminate\Database\Seeder;

class SampleDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create sample operators
        for ($i = 1; $i <= 10; $i++) {
            Operator::create([
                'name' => 'Betting Company ' . $i,
                'license_number' => 'LIC' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'email' => 'operator' . $i . '@example.com',
                'phone' => '080' . str_pad($i, 8, '0', STR_PAD_LEFT),
                'address' => 'Address ' . $i . ', Lagos',
                'status' => 'active',
                'registration_date' => now()
            ]);
        }

        // Create sample taxpayers
        for ($i = 1; $i <= 10; $i++) {
            Taxpayer::create([
                'first_name' => 'John' . $i,
                'last_name' => 'Doe' . $i,
                'tax_id' => 'TAX' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'email' => 'taxpayer' . $i . '@example.com',
                'phone' => '070' . str_pad($i, 8, '0', STR_PAD_LEFT),
                'address' => 'Taxpayer Address ' . $i,
                'date_of_birth' => '1990-01-' . str_pad($i, 2, '0', STR_PAD_LEFT),
                'status' => 'active',
                'registration_date' => now()
            ]);
        }

        echo "Created 10 operators and 10 taxpayers\n";
    }
}
