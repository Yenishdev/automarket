<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_attributes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('vehicle_category_id')->nullable()->constrained('vehicle_categories')->nullOnDelete();
            $table->foreignId('vehicle_subcategory_id')->nullable()->constrained('vehicle_subcategories')->nullOnDelete();
            $table->foreignId('vehicle_sub_subcategory_id')->nullable()->constrained('vehicle_sub_subcategories')->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('input_type')->default('text');
            $table->string('value_type')->default('text');
            $table->json('options')->nullable();
            $table->string('unit')->nullable();
            $table->boolean('is_required')->default(false);
            $table->boolean('is_filterable')->default(false);
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_attributes');
    }
};
