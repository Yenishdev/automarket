<?php

namespace Tests\Feature;

use App\Models\ApiAccessToken;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SellerProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_seller_can_update_profile_and_media(): void
    {
        Storage::fake('public');
        [$seller, $token] = $this->sellerWithToken();

        $response = $this->withToken($token)->post('/api/auth/seller/profile', [
            'name' => 'Ahmad Kareem',
            'email' => 'ahmad@example.com',
            'phone' => '+971501234567',
            'dealership_name' => 'Desert Motors',
            'company_name' => 'Desert Motors LLC',
            'business_type' => 'Showroom',
            'country' => 'United Arab Emirates',
            'city' => 'Dubai',
            'address' => 'Sheikh Zayed Road',
            'social_media_contact' => 'WhatsApp: +971501234567',
            'avatar' => UploadedFile::fake()->image('avatar.jpg', 400, 400)->size(500),
            'banner' => UploadedFile::fake()->image('banner.jpg', 1600, 400)->size(1200),
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.name', 'Ahmad Kareem')
            ->assertJsonPath('user.dealership_name', 'Desert Motors')
            ->assertJsonStructure(['user' => ['avatar_url', 'banner_image_url']]);

        $seller->refresh();
        $this->assertNotNull($seller->avatar_path);
        $this->assertNotNull($seller->banner_image_path);
        Storage::disk('public')->assertExists($seller->avatar_path);
        Storage::disk('public')->assertExists($seller->banner_image_path);
    }

    public function test_profile_update_rejects_invalid_media_and_unauthenticated_requests(): void
    {
        [, $token] = $this->sellerWithToken();

        $this->post('/api/auth/seller/profile')->assertUnauthorized();

        $this->withToken($token)->post('/api/auth/seller/profile', [
            'name' => 'Ahmad Kareem',
            'email' => 'ahmad@example.com',
            'phone' => '+971501234567',
            'dealership_name' => 'Desert Motors',
            'avatar' => UploadedFile::fake()->create('avatar.pdf', 100, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors('avatar');
    }

    private function sellerWithToken(): array
    {
        $legacyUser = User::query()->create([
            'name' => 'Token Owner',
            'email' => 'token-owner@example.com',
            'password' => 'password',
            'role' => 'super_admin',
            'status' => 'active',
        ]);

        $seller = Seller::query()->create([
            'name' => 'Original Seller',
            'email' => 'original@example.com',
            'phone' => '+971500000001',
            'password' => 'password',
            'role' => 'seller',
            'status' => 'active',
        ]);
        $plainToken = 'profile-test-token';

        $token = ApiAccessToken::query()->create([
            'user_id' => $legacyUser->id,
            'tokenable_type' => Seller::class,
            'tokenable_id' => $seller->id,
            'name' => 'profile-test',
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => now()->addHour(),
        ]);

        return [$seller, $token->id.'|'.$plainToken];
    }
}
