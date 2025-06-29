<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates a pivot table to represent the many-to-many relationship
     * between operators and taxpayers (punters).
     */
    public function up(): void
    {
        Schema::create('operator_taxpayer', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operator_id')->constrained()->onDelete('cascade');
            $table->foreignId('taxpayer_id')->constrained()->onDelete('cascade');
            $table->timestamps();
            
            // Ensure each operator-taxpayer combination is unique
            $table->unique(['operator_id', 'taxpayer_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('operator_taxpayer');
    }
};
