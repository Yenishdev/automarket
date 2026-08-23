<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicle_inquiries', function (Blueprint $table): void {
            $table->string('customer_country', 100)->nullable()->after('customer_phone')->index();
        });
    }

    public function down(): void
    {
        Schema::table('vehicle_inquiries', function (Blueprint $table): void {
            $table->dropIndex(['customer_country']);
            $table->dropColumn('customer_country');
        });
    }
};

