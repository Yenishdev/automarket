<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApiAccessToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class BrokerAuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember_me' => ['nullable', 'boolean'],
        ]);

        $user = User::query()
            ->where('email', $data['email'])
            ->where('role', 'broker')
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid broker credentials.'], 422);
        }

        if ($user->status !== 'active') {
            return response()->json([
                'message' => 'Broker account is not active.',
                'status' => $user->status,
            ], 403);
        }

        $user->forceFill([
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
            'last_login_user_agent' => $request->userAgent(),
            'last_login_device' => $this->detectDeviceLabel($request->userAgent()),
        ])->save();

        $rememberMe = $request->boolean('remember_me');
        $expiresAt = now()->addMinutes($rememberMe ? 60 * 24 * 30 : 60 * 10);
        $plainToken = Str::random(64);

        $token = ApiAccessToken::query()->create([
            'user_id' => $user->id,
            'tokenable_type' => User::class,
            'tokenable_id' => $user->id,
            'name' => $rememberMe ? 'broker-remember-me' : 'broker-session',
            'token_hash' => hash('sha256', $plainToken),
            'remember_me' => $rememberMe,
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'message' => 'Broker login successful.',
            'token_type' => 'Bearer',
            'access_token' => $token->id.'|'.$plainToken,
            'expires_at' => $expiresAt->toIso8601String(),
            'remember_me' => $rememberMe,
            'user' => $user->only([
                'id',
                'name',
                'email',
                'phone',
                'company_name',
                'dealership_name',
                'role',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
            ]),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => $user?->only([
                'id',
                'name',
                'email',
                'phone',
                'company_name',
                'dealership_name',
                'role',
                'status',
                'last_login_at',
                'last_login_ip',
                'last_login_user_agent',
                'last_login_device',
            ]),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->attributes->get('api_access_token');

        if ($token instanceof ApiAccessToken) {
            $token->forceFill(['revoked_at' => now()])->save();
        }

        return response()->json(['message' => 'Broker logged out successfully.']);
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
}
