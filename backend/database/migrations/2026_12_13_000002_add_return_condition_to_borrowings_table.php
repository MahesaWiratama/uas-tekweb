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
        if (! Schema::hasColumn('borrowings', 'return_condition')) {
            Schema::table('borrowings', function (Blueprint $table) {
                $table->string('return_condition', 30)->nullable()->after('missing_quantity');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('borrowings', 'return_condition')) {
            Schema::table('borrowings', function (Blueprint $table) {
                $table->dropColumn('return_condition');
            });
        }
    }
};
