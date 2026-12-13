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
        Schema::table('borrowings', function (Blueprint $table) {
            $table->unsignedInteger('returned_quantity')->nullable()->after('quantity');
            $table->unsignedInteger('missing_quantity')->default(0)->after('returned_quantity');
            $table->text('return_notes')->nullable()->after('notes');
            $table->timestamp('returned_at')->nullable()->after('return_notes');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('borrowings', function (Blueprint $table) {
            $table->dropColumn([
                'returned_quantity',
                'missing_quantity',
                'return_notes',
                'returned_at',
            ]);
        });
    }
};
