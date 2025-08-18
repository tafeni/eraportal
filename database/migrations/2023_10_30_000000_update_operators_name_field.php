<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Operator;

class UpdateOperatorsNameField extends Migration
{
    /**
     * Run the migration.
     */
    public function up(): void
    {
        // This migration is no longer needed as the 'name' column was renamed to 'CoyRemitterName'
        // in subsequent migrations. The data synchronization is not required.
        // Leaving this empty to avoid conflicts with the current schema.
    }

    /**
     * Reverse the migration.
     */
    public function down(): void
    {
        // No need to reverse this as it's just data synchronization
    }
}
