<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Drop the existing constraint
        DB::statement('ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_status_check');
        
        // Add the new constraint with 'billed' status
        DB::statement("ALTER TABLE transactions ADD CONSTRAINT transactions_status_check CHECK (status::text = ANY (ARRAY['pending'::text, 'validated'::text, 'rejected'::text, 'billed'::text]))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop the modified constraint
        DB::statement('ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_status_check');
        
        // Restore the original constraint without 'billed' status
        DB::statement("ALTER TABLE transactions ADD CONSTRAINT transactions_status_check CHECK (status::text = ANY (ARRAY['pending'::text, 'validated'::text, 'rejected'::text]))");
    }
};
