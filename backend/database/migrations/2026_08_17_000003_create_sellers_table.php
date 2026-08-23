<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('sellers')) {
            return;
        }

        Schema::create('sellers', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->string('role')->default('seller')->index();
            $table->string('phone')->nullable()->unique();
            $table->string('company_name')->nullable();
            $table->string('dealership_name')->nullable();
            $table->string('social_media_contact')->nullable();
            $table->string('id_document_path')->nullable();
            $table->string('passport_document_path')->nullable();
            $table->string('languages')->nullable();
            $table->decimal('service_price', 12, 2)->nullable();
            $table->unsignedInteger('handled_cars_count')->default(0);
            $table->decimal('average_rating', 3, 2)->default(0);
            $table->string('status')->default('pending')->index();
            $table->timestamp('last_login_at')->nullable();
            $table->string('last_login_ip')->nullable();
            $table->text('last_login_user_agent')->nullable();
            $table->string('last_login_device')->nullable();
            $table->timestamps();
        });

        if (! Schema::hasTable('users')) {
            return;
        }

        $existingSellers = DB::table('users')
            ->select([
                'id',
                'name',
                'email',
                'email_verified_at',
                'password',
                'remember_token',
                'phone',
                'company_name',
                'dealership_name',
                'social_media_contact',
                'id_document_path',
                'passport_document_path',
                'languages',
                'service_price',
                'handled_cars_count',
                'average_rating',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
                'created_at',
                'updated_at',
            ])
            ->where('role', 'seller')
            ->orderBy('id')
            ->get();

        foreach ($existingSellers as $seller) {
            DB::table('sellers')->updateOrInsert(
                ['id' => $seller->id],
                [
                    'name' => $seller->name,
                    'email' => $seller->email,
                    'email_verified_at' => $seller->email_verified_at,
                    'password' => $seller->password,
                    'remember_token' => $seller->remember_token,
                    'role' => 'seller',
                    'phone' => $seller->phone,
                    'company_name' => $seller->company_name,
                    'dealership_name' => $seller->dealership_name,
                    'social_media_contact' => $seller->social_media_contact,
                    'id_document_path' => $seller->id_document_path,
                    'passport_document_path' => $seller->passport_document_path,
                    'languages' => $seller->languages,
                    'service_price' => $seller->service_price,
                    'handled_cars_count' => $seller->handled_cars_count ?? 0,
                    'average_rating' => $seller->average_rating ?? 0,
                    'status' => $seller->status ?? 'pending',
                    'last_login_at' => $seller->last_login_at,
                    'last_login_ip' => $seller->last_login_ip,
                    'last_login_user_agent' => $seller->last_login_user_agent,
                    'last_login_device' => $seller->last_login_device,
                    'created_at' => $seller->created_at,
                    'updated_at' => $seller->updated_at,
                ],
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('sellers');
    }
};
