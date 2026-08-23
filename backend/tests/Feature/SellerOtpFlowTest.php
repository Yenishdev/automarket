<?php

namespace Tests\Feature;

use App\Models\SellerOtpRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SellerOtpFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_otp_send_creates_request_and_calls_resend(): void
    {
        Http::fake([
            'https://api.resend.com/*' => Http::response(['id' => 'email_123'], 200),
        ]);

        $response = $this->postJson('/api/auth/seller/otp/send', [
            'email' => 'seller@example.com',
        ]);

        $response
            ->assertOk()
            ->assertJsonStructure([
                'message',
                'otp_request_id',
                'channel',
                'provider',
                'expires_at',
            ]);

        $this->assertDatabaseHas('seller_otp_requests', [
            'email' => 'seller@example.com',
            'channel' => 'email',
            'provider' => 'resend',
        ]);
    }

    public function test_seller_registration_requires_verified_otp_request(): void
    {
        $otpRequest = SellerOtpRequest::query()->create([
            'email' => 'seller@example.com',
            'channel' => 'email',
            'provider' => 'resend',
            'otp_hash' => Hash::make('123456'),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(10),
        ]);

        $response = $this->postJson('/api/auth/seller/register', [
            'full_name' => 'Seller One',
            'email' => 'seller@example.com',
            'phone' => '+971500000123',
            'dealership_name' => 'Desert Motors',
            'social_media_contact' => 'WhatsApp: +971500000123',
            'business_type' => 'Showroom',
            'country' => 'United Arab Emirates',
            'address' => 'Dubai, United Arab Emirates',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'otp_request_id' => $otpRequest->id,
        ]);

        $response
            ->assertStatus(422)
            ->assertJson([
                'message' => 'Please verify the OTP before completing registration.',
            ]);
    }

    public function test_verified_otp_allows_seller_registration(): void
    {
        $otpRequest = SellerOtpRequest::query()->create([
            'email' => 'seller@example.com',
            'channel' => 'email',
            'provider' => 'resend',
            'otp_hash' => Hash::make('123456'),
            'attempts' => 1,
            'expires_at' => now()->addMinutes(10),
            'verified_at' => now(),
        ]);

        $response = $this->postJson('/api/auth/seller/register', [
            'full_name' => 'Seller One',
            'email' => 'seller@example.com',
            'phone' => '+971500000123',
            'dealership_name' => 'Desert Motors',
            'social_media_contact' => 'WhatsApp: +971500000123',
            'business_type' => 'Showroom',
            'country' => 'United Arab Emirates',
            'address' => 'Dubai, United Arab Emirates',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'otp_request_id' => $otpRequest->id,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.email', 'seller@example.com');

        $this->assertDatabaseHas('sellers', [
            'email' => 'seller@example.com',
            'role' => 'seller',
            'status' => 'pending',
            'business_type' => 'Showroom',
            'country' => 'United Arab Emirates',
            'address' => 'Dubai, United Arab Emirates',
        ]);

        $this->assertNotNull(SellerOtpRequest::query()->find($otpRequest->id)?->consumed_at);
    }
}
