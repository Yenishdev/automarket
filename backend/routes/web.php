<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/reset-password/{token}', function (Request $request, string $token) {
    $email = $request->query('email');
    $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/');

    return redirect()->away($frontendUrl . '/seller-reset-password?' . http_build_query([
        'token' => $token,
        'email' => $email,
    ]));
})->name('password.reset');
