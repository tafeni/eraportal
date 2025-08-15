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
        Schema::table('tax_bills', function (Blueprint $table) {
            $table->foreignId('agency_code_id')->nullable()->constrained('agency_codes')->onDelete('set null');
            $table->foreignId('revenue_code_id')->nullable()->constrained('revenue_codes')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tax_bills', function (Blueprint $table) {
            $table->dropForeign(['agency_code_id']);
            $table->dropForeign(['revenue_code_id']);
            $table->dropColumn(['agency_code_id', 'revenue_code_id']);
        });
    }
};
