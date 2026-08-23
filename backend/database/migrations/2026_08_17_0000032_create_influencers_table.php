<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('influencers')) {
            return;
        }

        Schema::create('influencers', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->string('role')->default('influencer')->index();
            $table->string('phone')->nullable()->unique();
            $table->string('social_media_contact')->nullable();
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

        $existingInfluencers = DB::table('users')
            ->select([
                'id',
                'name',
                'email',
                'email_verified_at',
                'password',
                'remember_token',
                'phone',
                'social_media_contact',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
                'created_at',
                'updated_at',
            ])
            ->where('role', 'influencer')
            ->orderBy('id')
            ->get();

        foreach ($existingInfluencers as $influencer) {
            DB::table('influencers')->updateOrInsert(
                ['id' => $influencer->id],
                [
                    'name' => $influencer->name,
                    'email' => $influencer->email,
                    'email_verified_at' => $influencer->email_verified_at,
                    'password' => $influencer->password,
                    'remember_token' => $influencer->remember_token,
                    'role' => 'influencer',
                    'phone' => $influencer->phone,
                    'social_media_contact' => $influencer->social_media_contact,
                    'status' => $influencer->status ?? 'pending',
                    'last_login_at' => $influencer->last_login_at,
                    'last_login_ip' => $influencer->last_login_ip,
                    'last_login_user_agent' => $influencer->last_login_user_agent,
                    'last_login_device' => $influencer->last_login_device,
                    'created_at' => $influencer->created_at,
                    'updated_at' => $influencer->updated_at,
                ],
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('influencers');
    }
};
