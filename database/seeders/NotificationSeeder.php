<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;

class NotificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get the first available user for user-specific notifications
        $firstUser = User::first();
        $userId = $firstUser ? $firstUser->id : null;

        // Create sample notifications
        $notifications = [
            [
                'user_id' => $userId,
                'type' => 'success',
                'title' => 'Tax Bill Generated Successfully',
                'message' => 'Tax bill #TB-2025-001 has been generated for Sportybet with total amount of ₦125,000.00',
                'action_url' => '/tax-bills/1',
                'action_text' => 'View Tax Bill',
                'created_at' => Carbon::now()->subMinutes(15),
                'read_at' => null,
            ],
            [
                'user_id' => $userId,
                'type' => 'warning',
                'title' => 'Pending Transaction Validation',
                'message' => '45 transactions are pending validation. Please review and approve to proceed with tax calculation.',
                'action_url' => '/transactions?status=pending',
                'action_text' => 'Review Transactions',
                'created_at' => Carbon::now()->subHours(2),
                'read_at' => null,
            ],
            [
                'user_id' => $userId,
                'type' => 'info',
                'title' => 'Monthly Report Available',
                'message' => 'Your monthly tax collection report for July 2025 is now available for download.',
                'action_url' => '/reports/monthly/2025-07',
                'action_text' => 'Download Report',
                'created_at' => Carbon::now()->subHours(6),
                'read_at' => Carbon::now()->subHours(4),
            ],
            [
                'user_id' => null, // System-wide notification
                'type' => 'error',
                'title' => 'API Integration Error',
                'message' => 'Failed to sync transaction data from BetKing API. Please check API configuration and retry.',
                'action_url' => '/api-management',
                'action_text' => 'Check API Settings',
                'created_at' => Carbon::now()->subHours(8),
                'read_at' => null,
            ],
            [
                'user_id' => $userId,
                'type' => 'success',
                'title' => 'Operator Registration Approved',
                'message' => 'New operator "Bet9ja Limited" has been successfully registered and activated in the system.',
                'action_url' => '/users?role=operator',
                'action_text' => 'View Operators',
                'created_at' => Carbon::now()->subDay(),
                'read_at' => Carbon::now()->subHours(20),
            ],
            [
                'user_id' => null, // System-wide notification
                'type' => 'warning',
                'title' => 'High Volume Alert',
                'message' => 'Unusual high transaction volume detected (2,500+ transactions in the last hour). System performance may be affected.',
                'action_url' => '/dashboard',
                'action_text' => 'View Analytics',
                'created_at' => Carbon::now()->subDay()->subHours(2),
                'read_at' => null,
            ],
            [
                'user_id' => null, // System-wide notification
                'type' => 'info',
                'title' => 'System Maintenance Scheduled',
                'message' => 'Scheduled maintenance on August 25, 2025 from 2:00 AM to 4:00 AM. System will be temporarily unavailable.',
                'action_url' => null,
                'action_text' => null,
                'created_at' => Carbon::now()->subDays(2),
                'read_at' => Carbon::now()->subDays(2)->addHours(1),
            ],
            [
                'user_id' => null, // System-wide notification
                'type' => 'success',
                'title' => 'Database Backup Completed',
                'message' => 'Daily database backup completed successfully. All data has been securely backed up to cloud storage.',
                'action_url' => null,
                'action_text' => null,
                'created_at' => Carbon::now()->subDays(3),
                'read_at' => Carbon::now()->subDays(3)->addMinutes(30),
            ],
            [
                'user_id' => $userId,
                'type' => 'info',
                'title' => 'New Tax Rate Update',
                'message' => 'Tax rates have been updated for Q4 2025. Please review the new rates and ensure compliance.',
                'action_url' => '/tax',
                'action_text' => 'View Tax Rates',
                'created_at' => Carbon::now()->subDays(4),
                'read_at' => null,
            ],
            [
                'user_id' => $userId,
                'type' => 'warning',
                'title' => 'Overdue Tax Bills',
                'message' => '12 tax bills are overdue for payment. Total outstanding amount: ₦2,450,000.00',
                'action_url' => '/tax-bills?status=overdue',
                'action_text' => 'View Overdue Bills',
                'created_at' => Carbon::now()->subDays(5),
                'read_at' => null,
            ],
            [
                'user_id' => null, // System-wide notification
                'type' => 'success',
                'title' => 'Security Update Applied',
                'message' => 'Latest security patches have been successfully applied to the system. All vulnerabilities have been addressed.',
                'action_url' => null,
                'action_text' => null,
                'created_at' => Carbon::now()->subWeek(),
                'read_at' => Carbon::now()->subWeek()->addHours(2),
            ],
            [
                'user_id' => $userId,
                'type' => 'info',
                'title' => 'Weekly Performance Report',
                'message' => 'Your weekly performance report is ready. Total transactions processed: 15,234. Revenue collected: ₦8,750,000.00',
                'action_url' => '/reports/weekly',
                'action_text' => 'View Report',
                'created_at' => Carbon::now()->subWeek()->subDays(2),
                'read_at' => Carbon::now()->subWeek()->subDay(),
            ]
        ];

        // Insert notifications into database
        foreach ($notifications as $notification) {
            Notification::create($notification);
        }
    }
}
