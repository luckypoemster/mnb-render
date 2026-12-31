<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // MySQL TEXT caps at 64KB; long posts overflow it (SQLite had no cap).
        if (Schema::getConnection()->getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE blogs MODIFY content LONGTEXT NOT NULL');
        }
    }

    public function down(): void
    {
    }
};
