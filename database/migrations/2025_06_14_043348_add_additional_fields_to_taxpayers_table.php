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
        Schema::table('taxpayers', function (Blueprint $table) {
            $table->string('bvn')->nullable()->after('last_name');
            $table->string('nin')->nullable()->after('bvn');
            $table->string('type_of_game')->nullable()->after('nin');
            $table->string('gender')->nullable()->after('email');
            $table->string('marital_status')->nullable()->after('gender');
            $table->string('business_sector')->nullable()->after('marital_status');
            $table->boolean('is_public_servant')->default(false)->after('business_sector');
            $table->string('occupation')->nullable()->after('is_public_servant');
            $table->string('local_government')->nullable()->after('occupation');
            $table->string('preferred_tax_office')->nullable()->after('local_government');
            $table->string('lcda')->nullable()->after('preferred_tax_office');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('taxpayers', function (Blueprint $table) {
            $table->dropColumn([
                'bvn',
                'nin',
                'type_of_game',
                'gender',
                'marital_status',
                'business_sector',
                'is_public_servant',
                'occupation',
                'local_government',
                'preferred_tax_office',
                'lcda'
            ]);
        });
    }
};
