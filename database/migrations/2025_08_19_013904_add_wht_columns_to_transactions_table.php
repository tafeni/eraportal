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
        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('wht_status', ['pending', 'submitted', 'failed', 'error'])->nullable()->after('status');
            $table->json('wht_response')->nullable()->after('wht_status');
            $table->string('wht_receipt_url')->nullable()->after('wht_response');
            $table->timestamp('wht_submitted_at')->nullable()->after('wht_receipt_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn(['wht_status', 'wht_response', 'wht_receipt_url', 'wht_submitted_at']);
        });
    }
};
