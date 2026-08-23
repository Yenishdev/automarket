<?php

namespace App\Http\Middleware;

use App\Models\ApiAccessToken;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureApiAccessTokenIsValid
{
    public function handle(Request $request, Closure $next): Response|JsonResponse
    {
        $bearerToken = $request->bearerToken();

        if (!is_string($bearerToken) || !str_contains($bearerToken, '|')) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        [$tokenId, $plainToken] = explode('|', $bearerToken, 2);

        if (!ctype_digit($tokenId)) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $token = ApiAccessToken::query()
            ->with(['user', 'tokenable'])
            ->whereKey((int) $tokenId)
            ->whereNull('revoked_at')
            ->first();

        $authenticatable = $token?->tokenable ?? $token?->user;

        if (
            ! $token ||
            ! $authenticatable ||
            ! hash_equals($token->token_hash, hash('sha256', $plainToken)) ||
            ($token->expires_at && $token->expires_at->isPast()) ||
            $authenticatable->status !== 'active'
        ) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $token->forceFill(['last_used_at' => now()])->save();

        $request->setUserResolver(fn () => $authenticatable);
        $request->attributes->set('api_access_token', $token);

        return $next($request);
    }
}
