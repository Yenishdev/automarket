<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table): void {
            $table->foreignId('subcategory_id')
                ->nullable()
                ->after('category_id')
                ->constrained('vehicle_subcategories')
                ->nullOnDelete();

            $table->foreignId('sub_subcategory_id')
                ->nullable()
                ->after('subcategory_id')
                ->constrained('vehicle_sub_subcategories')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('vehicles', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('sub_subcategory_id');
            $table->dropConstrainedForeignId('subcategory_id');
        });
    }
};
