<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sellers', function (Blueprint $table): void {
            $table->string('avatar_path')->nullable()->after('social_media_contact');
            $table->string('banner_image_path')->nullable()->after('avatar_path');
            $table->string('business_type')->nullable()->after('banner_image_path');
            $table->string('country')->nullable()->after('business_type');
            $table->string('city')->nullable()->after('country');
            $table->string('address')->nullable()->after('city');
        });
    }

    public function down(): void
    {
        Schema::table('sellers', function (Blueprint $table): void {
            $table->dropColumn([
                'avatar_path',
                'banner_image_path',
                'business_type',
                'country',
                'city',
                'address',
            ]);
        });
    }
};
