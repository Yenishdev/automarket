<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class OtpDeliveryService
{
    public function sendEmail(string $email, string $code): array
    {
        $provider = config('otp.default_provider', 'resend');

        if (app()->environment('local') && (! config('otp.providers.resend.api_key') || ! config('otp.providers.resend.from_email'))) {
            Log::info('Seller OTP dev fallback', [
                'email' => $email,
                'code' => $code,
                'provider' => 'log',
            ]);

            return [
                'provider' => 'log',
                'debug_otp' => $code,
            ];
        }

        if ($provider !== 'resend') {
            throw new RuntimeException('No supported email OTP provider is configured.');
        }

        $providerConfig = config('otp.providers.resend');
        $apiKey = $providerConfig['api_key'] ?? null;
        $fromEmail = $providerConfig['from_email'] ?? null;
        $fromName = $providerConfig['from_name'] ?? null;

        if (! $apiKey || ! $fromEmail) {
            throw new RuntimeException('Resend API credentials are not configured.');
        }

        $response = Http::withToken($apiKey)
            ->acceptJson()
            ->asJson()
            ->post('https://api.resend.com/emails', [
                'from' => $fromName ? "{$fromName} <{$fromEmail}>" : $fromEmail,
                'to' => [$email],
                'subject' => 'Your UAE Auto Bazaar seller OTP code',
                'text' => "Your UAE Auto Bazaar verification code is {$code}. It expires in " . config('otp.ttl_minutes', 1) . ' minute(s).',
                'html' => '<p>Your UAE Auto Bazaar verification code is <strong>' . e($code) . '</strong>.</p><p>This code expires in ' . e((string) config('otp.ttl_minutes', 1)) . ' minute(s).</p>',
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Resend OTP request failed.');
        }

        return [
            'provider' => $provider,
        ];
    }

    public function generateCode(): string
    {
        $length = max(4, (int) config('otp.length', 6));
        $minimum = 10 ** ($length - 1);
        $maximum = (10 ** $length) - 1;

        return (string) random_int($minimum, $maximum);
    }
}
