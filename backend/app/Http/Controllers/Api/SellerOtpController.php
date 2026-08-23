<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SellerOtpRequest;
use App\Services\OtpDeliveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Throwable;

class SellerOtpController extends Controller
{
    public function send(Request $request, OtpDeliveryService $otpDeliveryService): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $code = $otpDeliveryService->generateCode();
        $requestRecord = SellerOtpRequest::query()->create([
            'email' => $data['email'],
            'channel' => config('otp.default_channel', 'email'),
            'provider' => config('otp.default_provider', 'resend'),
            'otp_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes((int) config('otp.ttl_minutes', 1)),
        ]);

        try {
            $delivery = $otpDeliveryService->sendEmail($data['email'], $code);
        } catch (Throwable $throwable) {
            $requestRecord->delete();

            throw $throwable;
        }

        return response()->json([
            'message' => 'OTP sent successfully.',
            'otp_request_id' => $requestRecord->id,
            'channel' => $requestRecord->channel,
            'provider' => $delivery['provider'] ?? $requestRecord->provider,
            'expires_at' => $requestRecord->expires_at?->toIso8601String(),
            'debug_otp' => $delivery['debug_otp'] ?? null,
        ]);
    }

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'otp_request_id' => ['required', 'integer', 'exists:seller_otp_requests,id'],
            'code' => ['required', 'string', 'min:4', 'max:10'],
        ]);

        $otpRequest = SellerOtpRequest::query()->findOrFail($data['otp_request_id']);

        if ($otpRequest->consumed_at) {
            return response()->json([
                'message' => 'This OTP has already been used.',
            ], 422);
        }

        if ($otpRequest->expires_at->isPast()) {
            return response()->json([
                'message' => 'This OTP has expired.',
            ], 422);
        }

        $otpRequest->forceFill([
            'attempts' => $otpRequest->attempts + 1,
        ])->save();

        if (! Hash::check($data['code'], $otpRequest->otp_hash)) {
            return response()->json([
                'message' => 'The OTP code is invalid.',
            ], 422);
        }

        $otpRequest->forceFill([
            'verified_at' => now(),
        ])->save();

        return response()->json([
            'message' => 'OTP verified successfully.',
            'otp_request_id' => $otpRequest->id,
            'email' => $otpRequest->email,
            'expires_at' => $otpRequest->expires_at?->toIso8601String(),
        ]);
    }
}
