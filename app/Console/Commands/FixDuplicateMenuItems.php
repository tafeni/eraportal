<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\MenuItem;
use Illuminate\Support\Facades\DB;

class FixDuplicateMenuItems extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'fix:duplicate-menu-items {--user-id=1}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fix duplicate menu items for users';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $userId = $this->option('user-id');
        $user = User::find($userId);
        
        if (!$user) {
            $this->error("User with ID {$userId} not found.");
            return 1;
        }

        $this->info("Checking menu items for user: {$user->name} (ID: {$userId})");
        
        // Get current menu items count
        $currentCount = $user->menuItems()->count();
        $this->info("Current menu items count: {$currentCount}");
        
        // Get all menu items assigned to this user
        $userMenuItems = DB::table('user_menu_items')
            ->where('user_id', $userId)
            ->get();
            
        $this->info("Raw user_menu_items records: " . $userMenuItems->count());
        
        // Check for duplicates
        $menuItemIds = $userMenuItems->pluck('menu_item_id')->toArray();
        $uniqueMenuItemIds = array_unique($menuItemIds);
        
        if (count($menuItemIds) !== count($uniqueMenuItemIds)) {
            $this->warn("Found duplicate menu item assignments!");
            
            // Remove duplicates
            DB::table('user_menu_items')->where('user_id', $userId)->delete();
            
            // Re-assign unique menu items
            foreach ($uniqueMenuItemIds as $menuItemId) {
                DB::table('user_menu_items')->insert([
                    'user_id' => $userId,
                    'menu_item_id' => $menuItemId,
                    'active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            
            $this->info("Removed duplicates and reassigned unique menu items.");
        } else {
            $this->info("No duplicate menu items found.");
        }
        
        // Display final menu items
        $finalMenuItems = $user->fresh()->menuItems()->get();
        $this->info("Final menu items count: " . $finalMenuItems->count());
        
        $this->table(
            ['ID', 'Name', 'Display Name', 'URL', 'Category'],
            $finalMenuItems->map(function ($item) {
                return [
                    $item->id,
                    $item->name,
                    $item->display_name,
                    $item->url,
                    $item->category
                ];
            })->toArray()
        );
        
        return 0;
    }
}
