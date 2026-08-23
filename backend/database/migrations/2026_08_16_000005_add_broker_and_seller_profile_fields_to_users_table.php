<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('social_media_contact')->nullable()->after('phone');
            $table->string('dealership_name')->nullable()->after('company_name');
            $table->string('id_document_path')->nullable()->after('dealership_name');
            $table->string('passport_document_path')->nullable()->after('id_document_path');
            $table->string('languages')->nullable()->after('passport_document_path');
            $table->decimal('service_price', 12, 2)->nullable()->after('languages');
            $table->unsignedInteger('handled_cars_count')->default(0)->after('service_price');
            $table->decimal('average_rating', 3, 2)->default(0)->after('handled_cars_count');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'social_media_contact',
                'dealership_name',
                'id_document_path',
                'passport_document_path',
                'languages',
                'service_price',
                'handled_cars_count',
                'average_rating',
            ]);
        });
    }
};
