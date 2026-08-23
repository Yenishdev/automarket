<?php

return [
    'default_channel' => env('OTP_DEFAULT_CHANNEL', 'email'),
    'default_provider' => env('OTP_DEFAULT_PROVIDER', 'resend'),
    'ttl_minutes' => env('OTP_TTL_MINUTES', 1),
    'length' => env('OTP_LENGTH', 6),
    'providers' => [
        'resend' => [
            'api_key' => env('RESEND_API_KEY'),
            'from_email' => env('RESEND_FROM_EMAIL', env('MAIL_FROM_ADDRESS', 'hello@example.com')),
            'from_name' => env('RESEND_FROM_NAME', env('MAIL_FROM_NAME', env('APP_NAME', 'Laravel'))),
        ],
    ],
];
