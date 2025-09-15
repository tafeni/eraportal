<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\MenuItem;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get the superadmin role
        $superadminRole = Role::where('name', 'superadmin')->first();
        
        if (!$superadminRole) {
            $this->command->error('Superadmin role not found. Please run RoleSeeder first.');
            return;
        }

        // Create superadmin user
        $superadmin = User::updateOrCreate(
            ['email' => 'superadmin@gtproportal.com'],
            [
                'name' => 'Super Administrator',
                'email' => 'superadmin@gtproportal.com',
                'password' => Hash::make('SuperAdmin@123'),
                'role' => 'superadmin',
                'role_id' => $superadminRole->id,
                'active' => true,
                'email_verified_at' => now(),
                'metadata' => [
                    'created_by' => 'system',
                    'is_system_user' => true,
                    'permissions' => $superadminRole->permissions
                ]
            ]
        );

        // Assign all menu items to superadmin
        $allMenuItems = MenuItem::where('active', true)->pluck('id')->toArray();
        $superadmin->assignMenuItems($allMenuItems);

        $this->command->info('Superadmin user created successfully.');
        $this->command->info('Email: superadmin@gtproportal.com');
        $this->command->info('Password: SuperAdmin@123');
        $this->command->info('Please change the password after first login.');

        // Create a sample admin user for testing
        $adminRole = Role::where('name', 'admin')->first();
        if ($adminRole) {
            $admin = User::updateOrCreate(
                ['email' => 'admin@gtproportal.com'],
                [
                    'name' => 'System Administrator',
                    'email' => 'admin@gtproportal.com',
                    'password' => Hash::make('Admin@123'),
                    'role' => 'admin',
                    'role_id' => $adminRole->id,
                    'parent_id' => $superadmin->id,
                    'active' => true,
                    'email_verified_at' => now(),
                    'metadata' => [
                        'created_by' => 'superadmin',
                        'permissions' => $adminRole->permissions
                    ]
                ]
            );

            // Assign admin menu items
            $adminMenuItems = MenuItem::where('category', 'admin')
                                    ->where('active', true)
                                    ->pluck('id')
                                    ->toArray();
            $admin->assignMenuItems($adminMenuItems);

            $this->command->info('Sample admin user created successfully.');
            $this->command->info('Email: admin@gtproportal.com');
            $this->command->info('Password: Admin@123');
        }

        // Create a sample operator user for testing
        $operatorRole = Role::where('name', 'operator')->first();
        if ($operatorRole) {
            $operator = User::updateOrCreate(
                ['email' => 'operator@gtproportal.com'],
                [
                    'name' => 'System Operator',
                    'email' => 'operator@gtproportal.com',
                    'password' => Hash::make('Operator@123'),
                    'role' => 'operator',
                    'role_id' => $operatorRole->id,
                    'parent_id' => $superadmin->id,
                    'active' => true,
                    'email_verified_at' => now(),
                    'metadata' => [
                        'created_by' => 'superadmin',
                        'permissions' => $operatorRole->permissions
                    ]
                ]
            );

            // Assign operator menu items
            $operatorMenuItems = MenuItem::where('category', 'operator')
                                        ->where('active', true)
                                        ->pluck('id')
                                        ->toArray();
            $operator->assignMenuItems($operatorMenuItems);

            $this->command->info('Sample operator user created successfully.');
            $this->command->info('Email: operator@gtproportal.com');
            $this->command->info('Password: Operator@123');
        }

        // Create a sample staff user for testing
        $staffRole = Role::where('name', 'staff')->first();
        if ($staffRole && isset($admin)) {
            $staff = User::updateOrCreate(
                ['email' => 'staff@gtproportal.com'],
                [
                    'name' => 'Staff Member',
                    'email' => 'staff@gtproportal.com',
                    'password' => Hash::make('Staff@123'),
                    'role' => 'staff',
                    'role_id' => $staffRole->id,
                    'parent_id' => $admin->id, // Created by admin
                    'active' => true,
                    'email_verified_at' => now(),
                    'metadata' => [
                        'created_by' => 'admin',
                        'permissions' => $staffRole->permissions
                    ]
                ]
            );

            // Assign basic staff menu items
            $staffMenuItems = MenuItem::where('category', 'staff')
                                    ->where('active', true)
                                    ->pluck('id')
                                    ->toArray();
            $staff->assignMenuItems($staffMenuItems);

            $this->command->info('Sample staff user created successfully.');
            $this->command->info('Email: staff@gtproportal.com');
            $this->command->info('Password: Staff@123');
        }
    }
}
