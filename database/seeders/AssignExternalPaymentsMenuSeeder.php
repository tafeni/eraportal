<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MenuItem;
use App\Models\User;

class AssignExternalPaymentsMenuSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Find the External Payments menu item
        $externalPaymentsMenu = MenuItem::where('name', 'operator_external_payments')->first();

        if (!$externalPaymentsMenu) {
            $this->command->error('External Payments menu item not found. Please run HierarchicalMenuItemSeeder first.');
            return;
        }

        // Get all operator users (including operator staff through parent relationship)
        $operators = User::where('role', 'operator')
            ->where('active', true)
            ->get();

        $assignedCount = 0;

        foreach ($operators as $operator) {
            // Check if the operator already has this menu item assigned
            if (!$operator->menuItems()->where('menu_items.id', $externalPaymentsMenu->id)->exists()) {
                // Assign the External Payments menu item
                $operator->menuItems()->attach($externalPaymentsMenu->id, [
                    'active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $assignedCount++;
            }
        }

        $this->command->info("External Payments menu assigned to {$assignedCount} operator(s).");
        $this->command->info('Total operators found: ' . $operators->count());
    }
}
