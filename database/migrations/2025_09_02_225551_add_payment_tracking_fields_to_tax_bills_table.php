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
            $table->timestamp('paid_at')->nullable()->after('payment_date');
            $table->decimal('payment_amount', 15, 2)->nullable()->after('paid_at');
            $table->string('payment_method', 100)->nullable()->after('payment_amount');
            $table->string('payment_channel', 100)->nullable()->after('payment_method');
            $table->text('payment_failure_reason')->nullable()->after('payment_channel');
            $table->timestamp('last_payment_attempt')->nullable()->after('payment_failure_reason');
            
            // Add indexes for performance
            $table->index('paid_at');
            $table->index('payment_method');
            $table->index('last_payment_attempt');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tax_bills', function (Blueprint $table) {
            $table->dropIndex(['paid_at']);
            $table->dropIndex(['payment_method']);
            $table->dropIndex(['last_payment_attempt']);
            
            $table->dropColumn([
                'paid_at',
                'payment_amount',
                'payment_method',
                'payment_channel',
                'payment_failure_reason',
                'last_payment_attempt'
            ]);
        });
    }
};
