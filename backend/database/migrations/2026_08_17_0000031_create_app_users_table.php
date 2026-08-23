<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('app_users')) {
            return;
        }

        Schema::create('app_users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->string('role')->default('customer')->index();
            $table->string('phone')->nullable()->unique();
            $table->string('status')->default('active')->index();
            $table->timestamp('last_login_at')->nullable();
            $table->string('last_login_ip')->nullable();
            $table->text('last_login_user_agent')->nullable();
            $table->string('last_login_device')->nullable();
            $table->timestamps();
        });

        if (! Schema::hasTable('users')) {
            return;
        }

        $existingAppUsers = DB::table('users')
            ->select([
                'id',
                'name',
                'email',
                'email_verified_at',
                'password',
                'remember_token',
                'phone',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
                'created_at',
                'updated_at',
            ])
            ->where('role', 'customer')
            ->orderBy('id')
            ->get();

        foreach ($existingAppUsers as $appUser) {
            DB::table('app_users')->updateOrInsert(
                ['id' => $appUser->id],
                [
                    'name' => $appUser->name,
                    'email' => $appUser->email,
                    'email_verified_at' => $appUser->email_verified_at,
                    'password' => $appUser->password,
                    'remember_token' => $appUser->remember_token,
                    'role' => 'customer',
                    'phone' => $appUser->phone,
                    'status' => $appUser->status ?? 'active',
                    'last_login_at' => $appUser->last_login_at,
                    'last_login_ip' => $appUser->last_login_ip,
                    'last_login_user_agent' => $appUser->last_login_user_agent,
                    'last_login_device' => $appUser->last_login_device,
                    'created_at' => $appUser->created_at,
                    'updated_at' => $appUser->updated_at,
                ],
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('app_users');
    }
};
