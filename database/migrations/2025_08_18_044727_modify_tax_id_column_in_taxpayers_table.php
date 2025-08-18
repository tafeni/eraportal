<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('taxpayers', function (Blueprint $table) {
            // First, drop the unique constraint on tax_id
            $table->dropUnique(['tax_id']);
            
            // Then modify the tax_id column to be nullable
            $table->string('tax_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('taxpayers', function (Blueprint $table) {
            // Reverse the changes: make tax_id not nullable and add unique constraint back
            $table->string('tax_id')->nullable(false)->change();
            $table->unique('tax_id');
        });
    }
};
