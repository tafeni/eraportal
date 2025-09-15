<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Role;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'name' => 'superadmin',
                'display_name' => 'Super Administrator',
                'description' => 'Has complete access to the system and can manage all users, roles, and permissions.',
                'hierarchy_level' => 1,
                'permissions' => [
                    'manage_all_users',
                    'manage_all_roles',
                    'manage_all_permissions',
                    'impersonate_all_users',
                    'access_all_modules',
                    'system_configuration',
                    'view_system_logs',
                    'manage_tenants'
                ],
                'active' => true,
            ],
            [
                'name' => 'admin',
                'display_name' => 'Administrator',
                'description' => 'Can manage their own staff members and has access to administrative functions.',
                'hierarchy_level' => 2,
                'permissions' => [
                    'manage_own_staff',
                    'impersonate_own_staff',
                    'access_admin_modules',
                    'view_reports',
                    'manage_taxpayers',
                    'manage_tax_bills',
                    'manage_transactions',
                    'view_analytics'
                ],
                'active' => true,
            ],
            [
                'name' => 'operator',
                'display_name' => 'Operator',
                'description' => 'Can manage their own staff members and has access to operator functions.',
                'hierarchy_level' => 3,
                'permissions' => [
                    'manage_own_staff',
                    'impersonate_own_staff',
                    'access_operator_modules',
                    'view_own_reports',
                    'manage_own_taxpayers',
                    'manage_own_tax_bills',
                    'manage_own_transactions',
                    'submit_winning_records'
                ],
                'active' => true,
            ],
            [
                'name' => 'staff',
                'display_name' => 'Staff Member',
                'description' => 'Basic user with limited access to assigned modules only.',
                'hierarchy_level' => 4,
                'permissions' => [
                    'view_assigned_modules',
                    'basic_operations'
                ],
                'active' => true,
            ],
        ];

        foreach ($roles as $roleData) {
            Role::updateOrCreate(
                ['name' => $roleData['name']],
                $roleData
            );
        }

        $this->command->info('Default roles created successfully.');
    }
}
