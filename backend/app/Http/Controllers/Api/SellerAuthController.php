<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApiAccessToken;
use App\Models\Seller;
use App\Models\SellerOtpRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SellerAuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:sellers,email'],
            'phone' => ['required', 'string', 'max:50', 'unique:sellers,phone'],
            'dealership_name' => ['required', 'string', 'max:255'],
            'social_media_contact' => ['required', 'string', 'max:2000'],
            'city' => ['nullable', 'string', 'max:255'],
            'country' => ['required', 'string', 'max:255'],
            'business_type' => ['required', 'string', 'max:100'],
            'address' => ['required', 'string', 'max:500'],
            'otp_request_id' => ['required', 'integer', 'exists:seller_otp_requests,id'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $otpRequest = SellerOtpRequest::query()->findOrFail($data['otp_request_id']);

        if ($otpRequest->email !== $data['email']) {
            return response()->json([
                'message' => 'The verified OTP email must match the registration email.',
            ], 422);
        }

        if (! $otpRequest->verified_at) {
            return response()->json([
                'message' => 'Please verify the OTP before completing registration.',
            ], 422);
        }

        if ($otpRequest->consumed_at) {
            return response()->json([
                'message' => 'This OTP verification has already been used.',
            ], 422);
        }

        if ($otpRequest->expires_at->isPast()) {
            return response()->json([
                'message' => 'The OTP verification has expired. Please request a new code.',
            ], 422);
        }

        $seller = DB::transaction(function () use ($data, $otpRequest): Seller {
            $seller = Seller::query()->create([
                'name' => $data['full_name'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'company_name' => $data['dealership_name'],
                'dealership_name' => $data['dealership_name'],
                'social_media_contact' => $data['social_media_contact'] ?? null,
                'business_type' => $data['business_type'] ?? null,
                'country' => $data['country'] ?? null,
                'city' => $data['city'] ?? null,
                'address' => $data['address'] ?? null,
                'role' => 'seller',
                'status' => 'pending',
                'password' => Hash::make($data['password']),
            ]);

            $otpRequest->forceFill([
                'consumed_at' => now(),
            ])->save();

            return $seller;
        });

        Mail::raw(
            "Your seller registration was received successfully. Your account is pending admin approval.",
            function ($message) use ($seller): void {
                $message->to($seller->email)->subject('UAE Auto Bazaar registration received');
            }
        );

        return response()->json([
            'message' => 'Seller registration received. The account is pending admin approval.',
            'user' => $this->sellerPayload($seller),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember_me' => ['nullable', 'boolean'],
        ]);

        $seller = Seller::query()
            ->where('email', $credentials['email'])
            ->first();

        if (! $seller || ! Hash::check($credentials['password'], $seller->password)) {
            return response()->json(['message' => 'Invalid seller credentials.'], 422);
        }

        if ($seller->status !== 'active') {
            return response()->json([
                'message' => 'Seller account is not active yet.',
                'status' => $seller->status,
            ], 403);
        }

        $seller->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
            'last_login_user_agent' => $request->userAgent(),
            'last_login_device' => $this->detectDeviceLabel($request->userAgent()),
        ])->save();

        $rememberMe = $request->boolean('remember_me');
        $expiresAt = now()->addMinutes($rememberMe ? 60 * 24 * 30 : 60 * 8);
        $plainToken = Str::random(64);

        $token = ApiAccessToken::query()->create([
            'user_id' => $seller->id,
            'tokenable_type' => Seller::class,
            'tokenable_id' => $seller->id,
            'name' => $rememberMe ? 'seller-remember-me' : 'seller-session',
            'token_hash' => hash('sha256', $plainToken),
            'remember_me' => $rememberMe,
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'message' => 'Login successful.',
            'token_type' => 'Bearer',
            'access_token' => $token->id.'|'.$plainToken,
            'expires_at' => $expiresAt->toIso8601String(),
            'remember_me' => $rememberMe,
            'user' => $this->sellerPayload($seller),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->attributes->get('api_access_token');

        if ($token instanceof ApiAccessToken) {
            $token->forceFill(['revoked_at' => now()])->save();
        }

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request): JsonResponse
    {
        $seller = $request->user();

        return response()->json([
            'user' => $seller instanceof Seller ? $this->sellerPayload($seller) : null,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('sellers', 'email')->ignore($seller->id)],
            'phone' => ['required', 'string', 'max:50', Rule::unique('sellers', 'phone')->ignore($seller->id)],
            'company_name' => ['nullable', 'string', 'max:255'],
            'dealership_name' => ['required', 'string', 'max:255'],
            'social_media_contact' => ['required', 'string', 'max:2000'],
            'business_type' => ['required', 'string', 'max:100'],
            'country' => ['required', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:500'],
            'avatar' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=200,min_height=200,max_width=3000,max_height=3000'],
            'banner' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:min_width=800,min_height=180,max_width=6000,max_height=2500'],
            'remove_avatar' => ['nullable', 'boolean'],
            'remove_banner' => ['nullable', 'boolean'],
        ]);

        $oldAvatarPath = $seller->avatar_path;
        $oldBannerPath = $seller->banner_image_path;

        if ($request->hasFile('avatar')) {
            $data['avatar_path'] = $request->file('avatar')->store("seller-profiles/{$seller->id}/avatar", 'public');
        } elseif ($request->boolean('remove_avatar')) {
            $data['avatar_path'] = null;
        }

        if ($request->hasFile('banner')) {
            $data['banner_image_path'] = $request->file('banner')->store("seller-profiles/{$seller->id}/banner", 'public');
        } elseif ($request->boolean('remove_banner')) {
            $data['banner_image_path'] = null;
        }

        unset($data['avatar'], $data['banner'], $data['remove_avatar'], $data['remove_banner']);

        $seller->fill($data)->save();

        if ($oldAvatarPath && $oldAvatarPath !== $seller->avatar_path) {
            Storage::disk('public')->delete($oldAvatarPath);
        }

        if ($oldBannerPath && $oldBannerPath !== $seller->banner_image_path) {
            Storage::disk('public')->delete($oldBannerPath);
        }

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => $this->sellerPayload($seller->fresh()),
        ]);
    }

    public function updateProfileMedia(Request $request): JsonResponse
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller, 403);

        $data = $request->validate([
            'avatar' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=200,min_height=200,max_width=3000,max_height=3000'],
            'banner' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:min_width=800,min_height=180,max_width=6000,max_height=2500'],
            'remove_avatar' => ['nullable', 'boolean'],
            'remove_banner' => ['nullable', 'boolean'],
        ]);

        if (! $request->hasFile('avatar') && ! $request->hasFile('banner') && ! $request->boolean('remove_avatar') && ! $request->boolean('remove_banner')) {
            return response()->json(['message' => 'Choose a profile image or showroom banner.'], 422);
        }

        $oldAvatarPath = $seller->avatar_path;
        $oldBannerPath = $seller->banner_image_path;

        if ($request->hasFile('avatar')) {
            $seller->avatar_path = $request->file('avatar')->store("seller-profiles/{$seller->id}/avatar", 'public');
        } elseif ($request->boolean('remove_avatar')) {
            $seller->avatar_path = null;
        }

        if ($request->hasFile('banner')) {
            $seller->banner_image_path = $request->file('banner')->store("seller-profiles/{$seller->id}/banner", 'public');
        } elseif ($request->boolean('remove_banner')) {
            $seller->banner_image_path = null;
        }

        $seller->save();

        if ($oldAvatarPath && $oldAvatarPath !== $seller->avatar_path) {
            Storage::disk('public')->delete($oldAvatarPath);
        }

        if ($oldBannerPath && $oldBannerPath !== $seller->banner_image_path) {
            Storage::disk('public')->delete($oldBannerPath);
        }

        $message = match (true) {
            $request->hasFile('banner') => 'Showroom banner updated.',
            $request->hasFile('avatar') => 'Profile image updated.',
            $request->boolean('remove_banner') => 'Showroom banner removed.',
            default => 'Profile image removed.',
        };

        return response()->json([
            'message' => $message,
            'user' => $this->sellerPayload($seller->fresh()),
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $seller = Seller::query()
            ->where('email', $data['email'])
            ->first();

        if (! $seller) {
            return response()->json([
                'message' => 'If the email exists, a password reset link will be sent.',
            ]);
        }

        if (app()->environment('local') || config('mail.default') === 'log') {
            $token = Password::broker('sellers')->createToken($seller);

            return response()->json([
                'message' => 'Password reset link ready.',
                'reset_link' => route('password.reset', [
                    'token' => $token,
                    'email' => $seller->email,
                ]),
            ]);
        }

        $status = Password::broker('sellers')->sendResetLink([
            'email' => $seller->email,
        ]);

        return $status === Password::RESET_LINK_SENT
            ? response()->json([
                'message' => 'Password reset link sent.',
            ])
            : response()->json([
                'message' => 'Unable to send password reset link right now.',
            ], 422);
    }

    public function updateApproval(Request $request, Seller $seller): JsonResponse
    {
        abort_unless($request->user()?->role === 'super_admin', 403);
        abort_unless($seller->role === 'seller', 404);

        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(['active', 'pending'])],
        ]);

        $seller->forceFill([
            'status' => $data['status'],
        ])->save();

        return response()->json([
            'message' => $data['status'] === 'active'
                ? 'Seller approved successfully.'
                : 'Seller moved under admin approval.',
            'user' => $this->sellerPayload($seller),
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $status = Password::reset(
            [
                'email' => $data['email'],
                'password' => $data['password'],
                'password_confirmation' => $request->input('password_confirmation'),
                'token' => $data['token'],
            ],
            function (Seller $seller, string $password): void {
                $seller->forceFill([
                    'password' => Hash::make($password),
                ])->save();

                ApiAccessToken::query()
                    ->where('user_id', $seller->id)
                    ->orWhere(function ($query) use ($seller): void {
                        $query->where('tokenable_type', Seller::class)
                            ->where('tokenable_id', $seller->id);
                    })
                    ->delete();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            Mail::raw(
                'Your password was changed successfully.',
                function ($message) use ($data): void {
                    $message->to($data['email'])->subject('UAE Auto Bazaar password changed');
                }
            );

            return response()->json([
                'message' => 'Password reset successfully.',
            ]);
        }

        return response()->json([
            'message' => 'The password reset token is invalid or expired.',
        ], 422);
    }

    private function detectDeviceLabel(?string $userAgent): string
    {
        $userAgent = $userAgent ?? '';

        return match (true) {
            Str::contains($userAgent, ['iPhone', 'iPad', 'iPod']) => 'iOS device',
            Str::contains($userAgent, 'Android') => 'Android device',
            Str::contains($userAgent, 'Windows') => 'Windows device',
            Str::contains($userAgent, 'Macintosh') => 'Mac device',
            Str::contains($userAgent, 'Linux') => 'Linux device',
            default => 'Web browser',
        };
    }

    private function sellerPayload(Seller $seller): array
    {
        return [
            ...$seller->only([
                'id',
                'name',
                'email',
                'phone',
                'company_name',
                'dealership_name',
                'social_media_contact',
                'business_type',
                'country',
                'city',
                'address',
                'role',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
            ]),
            'avatar_url' => $seller->avatar_path
                ? route('seller.media', ['seller' => $seller->id, 'type' => 'avatar']).'?v='.$seller->updated_at?->timestamp
                : null,
            'banner_image_url' => $seller->banner_image_path
                ? route('seller.media', ['seller' => $seller->id, 'type' => 'banner']).'?v='.$seller->updated_at?->timestamp
                : null,
        ];
    }
}
