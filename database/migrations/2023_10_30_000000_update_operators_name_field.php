<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Operator;

class UpdateOperatorsNameField extends Migration
{
    /**
     * Run the migration.
     */
    public function up(): void
    {
        // Copy CoyRemitterName to name field for all existing operators
        $operators = Operator::all();
        foreach ($operators as $operator) {
            if (empty($operator->name) && !empty($operator->CoyRemitterName)) {
                $operator->name = $operator->CoyRemitterName;
                $operator->save();
            }
        }
    }

    /**
     * Reverse the migration.
     */
    public function down(): void
    {
        // No need to reverse this as it's just data synchronization
    }
}
