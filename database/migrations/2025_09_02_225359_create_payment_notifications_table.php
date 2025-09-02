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
        Schema::create('payment_notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tax_bill_id')->nullable();
            $table->string('bank_code', 10)->nullable();
            $table->string('bank_name')->nullable();
            $table->string('channel_code', 50)->nullable();
            $table->string('customer_id')->nullable();
            $table->string('hash')->nullable();
            $table->text('narration')->nullable();
            $table->string('provider', 100)->nullable();
            $table->string('reference')->nullable();
            $table->string('session_id')->nullable();
            $table->string('source_account', 50)->nullable();
            $table->string('source_account_name')->nullable();
            $table->string('source_bank')->nullable();
            $table->string('source_bank_code', 10)->nullable();
            $table->string('status', 50);
            $table->string('tran_response_code', 10)->nullable();
            $table->string('tran_response_message')->nullable();
            $table->decimal('transaction_amount', 15, 2);
            $table->timestamp('transaction_date');
            $table->decimal('transaction_fee', 15, 2)->nullable();
            $table->string('transaction_reference');
            $table->string('virtual_account_name')->nullable();
            $table->string('virtual_account_no', 50)->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->json('raw_payload')->nullable();
            $table->text('status_note')->nullable();
            $table->timestamps();

            // Indexes for performance
            $table->index('tax_bill_id');
            $table->index('reference');
            $table->index('transaction_reference');
            $table->index('status');
            $table->index('provider');
            $table->index('transaction_date');

            // Foreign key constraint
            $table->foreign('tax_bill_id')->references('id')->on('tax_bills')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_notifications');
    }
};
