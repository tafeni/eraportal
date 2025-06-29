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
            // Change payment_reference column from VARCHAR(255) to TEXT
            $table->text('payment_reference')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tax_bills', function (Blueprint $table) {
            // Change back to VARCHAR(255) if needed
            $table->string('payment_reference')->nullable()->change();
        });
    }
};
