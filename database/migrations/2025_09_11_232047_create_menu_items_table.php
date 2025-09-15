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
        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Dashboard, Users, etc.
            $table->string('display_name');
            $table->string('icon')->nullable(); // Icon class or emoji
            $table->string('route')->nullable(); // Laravel route name
            $table->string('url')->nullable(); // Direct URL if no route
            $table->string('category')->default('main'); // main, admin, operator, etc.
            $table->integer('sort_order')->default(0);
            $table->boolean('active')->default(true);
            $table->json('required_permissions')->nullable(); // JSON array of required permissions
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('menu_items');
    }
};
