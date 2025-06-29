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
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operator_id')->constrained()->onDelete('cascade');
            $table->foreignId('taxpayer_id')->constrained()->onDelete('cascade');
            $table->foreignId('tax_bill_id')->nullable()->constrained()->onDelete('set null');
            $table->string('transaction_reference')->unique();
            $table->decimal('bet_amount', 15, 2);
            $table->decimal('winning_amount', 15, 2);
            $table->decimal('tax_amount', 15, 2);
            $table->dateTime('transaction_date');
            $table->enum('status', ['pending', 'processed', 'failed'])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
