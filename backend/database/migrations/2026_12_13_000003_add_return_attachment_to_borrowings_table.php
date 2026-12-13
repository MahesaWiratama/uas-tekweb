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
        if (! Schema::hasColumn('borrowings', 'return_attachment_path')) {
            Schema::table('borrowings', function (Blueprint $table) {
                $table->string('return_attachment_path', 500)->nullable()->after('return_notes');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('borrowings', 'return_attachment_path')) {
            Schema::table('borrowings', function (Blueprint $table) {
                $table->dropColumn('return_attachment_path');
            });
        }
    }
};
