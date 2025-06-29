<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\Operator;
use Illuminate\Support\Facades\Hash;

class CreateOperatorUser extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'create:operator-user';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create a new operator user';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        // Create or find the Bet9ja operator
        $operator = Operator::firstOrCreate([
            'license_number' => 'LIC011'
        ], [
            'name' => 'Bet9ja',
            'email' => 'contact@bet9ja.com',
            'phone' => '+2348000000000',
            'address' => 'Lagos, Nigeria',
            'registration_date' => now(),
            'status' => 'active',
        ]);

        // Create the operator user
        $user = User::create([
            'name' => 'Bet9ja Operator',
            'email' => 'bet9ja@gmail.com',
            'password' => Hash::make('operator12345'),
            'operator_id' => $operator->id,
            'role' => 'operator',
            'email_verified_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->info('Operator user created successfully!');
        $this->info('Email: bet9ja@gmail.com');
        $this->info('Password: operator12345');
        $this->info('Operator: ' . $operator->name . ' (License: ' . $operator->license_number . ')');
        
        return 0;
    }
}
