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
        Schema::table('users', function (Blueprint $table) {
            // Add role_id foreign key to reference roles table
            $table->foreignId('role_id')->nullable()->after('role')->constrained()->onDelete('set null');
            
            // Add parent_id for user hierarchy (who created this user)
            $table->foreignId('parent_id')->nullable()->after('role_id')->constrained('users')->onDelete('set null');
            
            // Add tenant_id for multi-tenancy (optional, for future use)
            $table->string('tenant_id')->nullable()->after('parent_id');
            
            // Add impersonation tracking
            $table->foreignId('impersonated_by')->nullable()->after('tenant_id')->constrained('users')->onDelete('set null');
            $table->timestamp('impersonation_started_at')->nullable()->after('impersonated_by');
            
            // Add additional user metadata
            $table->json('metadata')->nullable()->after('impersonation_started_at');
            $table->timestamp('last_login_at')->nullable()->after('metadata');
            $table->string('avatar')->nullable()->after('last_login_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropForeign(['parent_id']);
            $table->dropForeign(['impersonated_by']);
            $table->dropColumn([
                'role_id', 
                'parent_id', 
                'tenant_id', 
                'impersonated_by', 
                'impersonation_started_at',
                'metadata',
                'last_login_at',
                'avatar'
            ]);
        });
    }
};
