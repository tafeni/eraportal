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
            // Add punter personal details columns (nullable for existing records)
            $table->string('punter_full_name', 255)->nullable()->after('transaction_reference');
            $table->string('punter_bvn', 11)->nullable()->after('punter_full_name');
            $table->string('punter_nin', 11)->nullable()->after('punter_bvn');
            $table->string('punter_email', 255)->nullable()->after('punter_nin');
            $table->string('punter_telephone', 20)->nullable()->after('punter_email');
            $table->enum('punter_gender', ['male', 'female'])->nullable()->after('punter_telephone');
            $table->text('punter_contact_address')->nullable()->after('punter_gender');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            // Remove punter personal details columns
            $table->dropColumn([
                'punter_full_name',
                'punter_bvn',
                'punter_nin',
                'punter_email',
                'punter_telephone',
                'punter_gender',
                'punter_contact_address'
            ]);
        });
    }
};
