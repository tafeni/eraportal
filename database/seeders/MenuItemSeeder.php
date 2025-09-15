<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\MenuItem;

class MenuItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $menuItems = [
            // Admin Menu Items
            [
                'name' => 'admin_dashboard',
                'display_name' => 'Dashboard',
                'icon' => '📊',
                'url' => '/dashboard',
                'category' => 'admin',
                'sort_order' => 1,
                'required_permissions' => ['access_admin_modules'],
            ],
            [
                'name' => 'user_management',
                'display_name' => 'User Management',
                'icon' => '👥',
                'url' => '/admin/users',
                'category' => 'admin',
                'sort_order' => 2,
                'required_permissions' => ['manage_all_users', 'manage_own_staff'],
            ],
            [
                'name' => 'role_management',
                'display_name' => 'Role Management',
                'icon' => '🔐',
                'url' => '/admin/roles',
                'category' => 'admin',
                'sort_order' => 3,
                'required_permissions' => ['manage_all_roles'],
            ],
            [
                'name' => 'tax_bill_generation',
                'display_name' => 'Tax Bill Generation',
                'icon' => '📄',
                'url' => '/tax-bills',
                'category' => 'admin',
                'sort_order' => 4,
                'required_permissions' => ['manage_tax_bills'],
            ],
            [
                'name' => 'taxpayer_management',
                'display_name' => 'Tax Payer ID Management',
                'icon' => '🆔',
                'url' => '/taxpayers',
                'category' => 'admin',
                'sort_order' => 5,
                'required_permissions' => ['manage_taxpayers'],
            ],
            [
                'name' => 'operators',
                'display_name' => 'Operators',
                'icon' => '🏢',
                'url' => '/operators',
                'category' => 'admin',
                'sort_order' => 6,
                'required_permissions' => ['manage_all_users'],
            ],
            [
                'name' => 'audit_compliance',
                'display_name' => 'Audit and Compliance',
                'icon' => '🔍',
                'url' => '/audit',
                'category' => 'admin',
                'sort_order' => 7,
                'required_permissions' => ['view_analytics'],
            ],
            [
                'name' => 'admin_transactions',
                'display_name' => 'Transactions',
                'icon' => '💳',
                'url' => '/transactions',
                'category' => 'admin',
                'sort_order' => 8,
                'required_permissions' => ['manage_transactions'],
            ],
            [
                'name' => 'admin_reports',
                'display_name' => 'Reports',
                'icon' => '📈',
                'url' => '/reports',
                'category' => 'admin',
                'sort_order' => 9,
                'required_permissions' => ['view_reports'],
            ],
            [
                'name' => 'notifications',
                'display_name' => 'Notifications',
                'icon' => '🔔',
                'url' => '/notifications',
                'category' => 'admin',
                'sort_order' => 10,
                'required_permissions' => ['access_admin_modules'],
            ],
            [
                'name' => 'settings',
                'display_name' => 'Settings',
                'icon' => '⚙️',
                'url' => '/settings',
                'category' => 'admin',
                'sort_order' => 11,
                'required_permissions' => ['system_configuration'],
            ],
            [
                'name' => 'data_analytics',
                'display_name' => 'Data Analytics',
                'icon' => '📊',
                'url' => '/analytics',
                'category' => 'admin',
                'sort_order' => 12,
                'required_permissions' => ['view_analytics'],
            ],
            [
                'name' => 'api_management',
                'display_name' => 'API Management',
                'icon' => '🔧',
                'url' => '/api-management',
                'category' => 'admin',
                'sort_order' => 13,
                'required_permissions' => ['system_configuration'],
            ],
            [
                'name' => 'admin_support',
                'display_name' => 'Support',
                'icon' => '💬',
                'url' => '/support',
                'category' => 'admin',
                'sort_order' => 14,
                'required_permissions' => ['access_admin_modules'],
            ],

            // Operator Menu Items
            [
                'name' => 'operator_dashboard',
                'display_name' => 'Dashboard',
                'icon' => '📊',
                'url' => '/operator/dashboard',
                'category' => 'operator',
                'sort_order' => 1,
                'required_permissions' => ['access_operator_modules'],
            ],
            [
                'name' => 'operator_transactions',
                'display_name' => 'Transactions',
                'icon' => '💳',
                'url' => '/operator/transactions',
                'category' => 'operator',
                'sort_order' => 2,
                'required_permissions' => ['manage_own_transactions'],
            ],
            [
                'name' => 'operator_taxpayers',
                'display_name' => 'Taxpayers',
                'icon' => '👥',
                'url' => '/operator/taxpayers',
                'category' => 'operator',
                'sort_order' => 3,
                'required_permissions' => ['manage_own_taxpayers'],
            ],
            [
                'name' => 'operator_tax_bills',
                'display_name' => 'Tax Bills',
                'icon' => '📄',
                'url' => '/operator/tax-bills',
                'category' => 'operator',
                'sort_order' => 4,
                'required_permissions' => ['manage_own_tax_bills'],
            ],
            [
                'name' => 'operator_profile',
                'display_name' => 'Profile',
                'icon' => '👤',
                'url' => '/operator/profile',
                'category' => 'operator',
                'sort_order' => 5,
                'required_permissions' => ['access_operator_modules'],
            ],
            [
                'name' => 'operator_reports',
                'display_name' => 'Reports',
                'icon' => '📈',
                'url' => '/operator/reports',
                'category' => 'operator',
                'sort_order' => 6,
                'required_permissions' => ['view_own_reports'],
            ],
            [
                'name' => 'operator_support',
                'display_name' => 'Support',
                'icon' => '💬',
                'url' => '/operator/support',
                'category' => 'operator',
                'sort_order' => 7,
                'required_permissions' => ['access_operator_modules'],
            ],

            // Staff Menu Items (Basic)
            [
                'name' => 'staff_dashboard',
                'display_name' => 'Dashboard',
                'icon' => '📊',
                'url' => '/staff/dashboard',
                'category' => 'staff',
                'sort_order' => 1,
                'required_permissions' => ['view_assigned_modules'],
            ],
            [
                'name' => 'staff_profile',
                'display_name' => 'Profile',
                'icon' => '👤',
                'url' => '/staff/profile',
                'category' => 'staff',
                'sort_order' => 2,
                'required_permissions' => ['view_assigned_modules'],
            ],

            // Superadmin Menu Items
            [
                'name' => 'superadmin_dashboard',
                'display_name' => 'Super Dashboard',
                'icon' => '🚀',
                'url' => '/superadmin/dashboard',
                'category' => 'superadmin',
                'sort_order' => 1,
                'required_permissions' => ['access_all_modules'],
            ],
            [
                'name' => 'system_users',
                'display_name' => 'System Users',
                'icon' => '👥',
                'url' => '/superadmin/users',
                'category' => 'superadmin',
                'sort_order' => 2,
                'required_permissions' => ['manage_all_users'],
            ],
            [
                'name' => 'system_roles',
                'display_name' => 'System Roles',
                'icon' => '🔐',
                'url' => '/superadmin/roles',
                'category' => 'superadmin',
                'sort_order' => 3,
                'required_permissions' => ['manage_all_roles'],
            ],
            [
                'name' => 'system_configuration',
                'display_name' => 'System Configuration',
                'icon' => '⚙️',
                'url' => '/superadmin/config',
                'category' => 'superadmin',
                'sort_order' => 4,
                'required_permissions' => ['system_configuration'],
            ],
            [
                'name' => 'system_logs',
                'display_name' => 'System Logs',
                'icon' => '📋',
                'url' => '/superadmin/logs',
                'category' => 'superadmin',
                'sort_order' => 5,
                'required_permissions' => ['view_system_logs'],
            ],
        ];

        foreach ($menuItems as $menuData) {
            MenuItem::updateOrCreate(
                ['name' => $menuData['name']],
                $menuData
            );
        }

        $this->command->info('Default menu items created successfully.');
    }
}
