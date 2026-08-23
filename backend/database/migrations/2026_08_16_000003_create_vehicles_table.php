<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('broker_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('category_id')->constrained('vehicle_categories')->restrictOnDelete();
            $table->string('title');
            $table->string('make');
            $table->string('model');
            $table->string('trim')->nullable();
            $table->unsignedSmallInteger('year');
            $table->string('vin', 32)->nullable()->index();
            $table->string('stock_number')->nullable()->index();
            $table->unsignedInteger('mileage')->nullable();
            $table->string('engine')->nullable();
            $table->unsignedTinyInteger('cylinders')->nullable();
            $table->string('fuel_type')->nullable();
            $table->string('transmission_type')->nullable();
            $table->string('drive_type')->nullable();
            $table->string('body_type')->nullable();
            $table->string('exterior_color')->nullable();
            $table->string('interior_color')->nullable();
            $table->unsignedTinyInteger('seats')->nullable();
            $table->string('condition')->nullable();
            $table->string('starts')->nullable();
            $table->string('drives')->nullable();
            $table->string('keys')->nullable();
            $table->string('airbags')->nullable();
            $table->string('primary_damage')->nullable();
            $table->string('secondary_damage')->nullable();
            $table->text('mechanical_notes')->nullable();
            $table->longText('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->string('currency', 10)->default('AED');
            $table->boolean('is_fixed_price')->default(true);
            $table->decimal('export_price', 12, 2)->nullable();
            $table->boolean('recovery_available')->default(false);
            $table->decimal('recovery_price', 12, 2)->nullable();
            $table->string('status')->default('draft')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
