<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MenuItem;

class HierarchicalMenuItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear existing menu items
        MenuItem::truncate();

        $menuItems = [
            // Admin Menu Items (matching static adminMenuItems array in AuthenticatedLayout)
            [
                'name' => 'admin_dashboard',
                'display_name' => 'Dashboard',
                'icon' => '📊',
                'url' => '/dashboard',
                'category' => 'admin',
                'sort_order' => 1,
                'active' => true,
                'required_permissions' => ['view_dashboard']
            ],
            [
                'name' => 'admin_user_management',
                'display_name' => 'User Management',
                'icon' => '👥',
                'url' => '/users',
                'category' => 'admin',
                'sort_order' => 2,
                'active' => true,
                'required_permissions' => ['manage_all_users', 'manage_own_staff']
            ],
            [
                'name' => 'admin_tax_management',
                'display_name' => 'Tax Management',
                'icon' => '💰',
                'url' => '/tax',
                'category' => 'admin',
                'sort_order' => 3,
                'active' => true,
                'required_permissions' => ['manage_taxes']
            ],
            [
                'name' => 'admin_tax_bill_generation',
                'display_name' => 'Tax Bill Generation',
                'icon' => '📄',
                'url' => '/tax-bills',
                'category' => 'admin',
                'sort_order' => 4,
                'active' => true,
                'required_permissions' => ['manage_tax_bills']
            ],
            [
                'name' => 'admin_taxpayer_management',
                'display_name' => 'Tax Payer ID Management',
                'icon' => '🆔',
                'url' => '/taxpayers',
                'category' => 'admin',
                'sort_order' => 5,
                'active' => true,
                'required_permissions' => ['manage_taxpayers']
            ],
            [
                'name' => 'admin_operators',
                'display_name' => 'Operators',
                'icon' => '🏢',
                'url' => '/operators',
                'category' => 'admin',
                'sort_order' => 6,
                'active' => true,
                'required_permissions' => ['manage_operators']
            ],
            [
                'name' => 'admin_audit_compliance',
                'display_name' => 'Audit and Compliance',
                'icon' => '🔍',
                'url' => '/audit',
                'category' => 'admin',
                'sort_order' => 7,
                'active' => true,
                'required_permissions' => ['view_audit']
            ],
            [
                'name' => 'admin_transactions',
                'display_name' => 'Transactions',
                'icon' => '💳',
                'url' => '/transactions',
                'category' => 'admin',
                'sort_order' => 8,
                'active' => true,
                'required_permissions' => ['manage_transactions']
            ],
            [
                'name' => 'admin_reports',
                'display_name' => 'Reports',
                'icon' => '📈',
                'url' => '/reports',
                'category' => 'admin',
                'sort_order' => 9,
                'active' => true,
                'required_permissions' => ['view_reports']
            ],
            [
                'name' => 'admin_notifications',
                'display_name' => 'Notifications',
                'icon' => '🔔',
                'url' => '/notifications',
                'category' => 'admin',
                'sort_order' => 10,
                'active' => true,
                'required_permissions' => ['view_notifications']
            ],
            [
                'name' => 'admin_settings',
                'display_name' => 'Settings',
                'icon' => '⚙️',
                'url' => '/settings',
                'category' => 'admin',
                'sort_order' => 11,
                'active' => true,
                'required_permissions' => ['manage_settings']
            ],
            [
                'name' => 'admin_analytics',
                'display_name' => 'Data Analytics',
                'icon' => '📊',
                'url' => '/analytics',
                'category' => 'admin',
                'sort_order' => 12,
                'active' => true,
                'required_permissions' => ['view_analytics']
            ],
            [
                'name' => 'admin_api_management',
                'display_name' => 'API Management',
                'icon' => '🔧',
                'url' => '/api-management',
                'category' => 'admin',
                'sort_order' => 13,
                'active' => true,
                'required_permissions' => ['manage_api']
            ],
            [
                'name' => 'admin_support',
                'display_name' => 'Support',
                'icon' => '💬',
                'url' => '/support',
                'category' => 'admin',
                'sort_order' => 14,
                'active' => true,
                'required_permissions' => ['view_support']
            ],

            // Operator Menu Items (matching static operatorMenuItems array in AuthenticatedLayout)
            [
                'name' => 'operator_dashboard',
                'display_name' => 'Dashboard',
                'icon' => '📊',
                'url' => '/operator/dashboard',
                'category' => 'operator',
                'sort_order' => 1,
                'active' => true,
                'required_permissions' => ['view_operator_dashboard']
            ],
            [
                'name' => 'operator_transactions',
                'display_name' => 'Transactions',
                'icon' => '💳',
                'url' => '/operator/transactions',
                'category' => 'operator',
                'sort_order' => 2,
                'active' => true,
                'required_permissions' => ['manage_operator_transactions']
            ],
            [
                'name' => 'operator_taxpayers',
                'display_name' => 'Taxpayers',
                'icon' => '👥',
                'url' => '/operator/taxpayers',
                'category' => 'operator',
                'sort_order' => 3,
                'active' => true,
                'required_permissions' => ['manage_operator_taxpayers']
            ],
            [
                'name' => 'operator_tax_bills',
                'display_name' => 'Tax Bills',
                'icon' => '📄',
                'url' => '/operator/tax-bills',
                'category' => 'operator',
                'sort_order' => 4,
                'active' => true,
                'required_permissions' => ['manage_operator_tax_bills']
            ],
            [
                'name' => 'operator_external_payments',
                'display_name' => 'External Payments',
                'icon' => '💰',
                'url' => '/operator/external-payments',
                'category' => 'operator',
                'sort_order' => 5,
                'active' => true,
                'required_permissions' => ['manage_operator_external_payments']
            ],
            [
                'name' => 'operator_profile',
                'display_name' => 'Profile',
                'icon' => '👤',
                'url' => '/operator/profile',
                'category' => 'operator',
                'sort_order' => 6,
                'active' => true,
                'required_permissions' => ['manage_operator_profile']
            ],
            [
                'name' => 'operator_reports',
                'display_name' => 'Reports',
                'icon' => '📈',
                'url' => '/operator/reports',
                'category' => 'operator',
                'sort_order' => 7,
                'active' => true,
                'required_permissions' => ['view_operator_reports']
            ],
            [
                'name' => 'operator_support',
                'display_name' => 'Support',
                'icon' => '💬',
                'url' => '/operator/support',
                'category' => 'operator',
                'sort_order' => 8,
                'active' => true,
                'required_permissions' => ['view_operator_support']
            ]
        ];

        foreach ($menuItems as $menuItem) {
            MenuItem::create($menuItem);
        }

        $this->command->info('Hierarchical menu items created successfully.');
        $this->command->info('Admin menu items: 14');
        $this->command->info('Operator menu items: 8');
        $this->command->info('Total menu items: 22');
    }
}
