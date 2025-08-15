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
            $table->string('web_guid')->nullable()->after('payment_reference');
            $table->json('web_guid_response')->nullable()->after('web_guid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tax_bills', function (Blueprint $table) {
            $table->dropColumn('web_guid_response');
            $table->dropColumn('web_guid');
        });
    }
};
