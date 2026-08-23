<?php

use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\BrokerAuthController;
use App\Http\Controllers\Api\SellerOtpController;
use App\Http\Controllers\Api\SellerAuthController;
use App\Http\Controllers\Api\SellerMediaController;
use App\Http\Controllers\Api\SellerLeadController;
use App\Http\Controllers\Api\AdminVehicleCatalogController;
use App\Http\Controllers\Api\VehicleCategoryController;
use App\Http\Controllers\Api\VehicleController;
use App\Http\Middleware\EnsureApiAccessTokenIsValid;
use Illuminate\Support\Facades\Route;

Route::prefix('auth/seller')->group(function () {
    Route::post('/otp/send', [SellerOtpController::class, 'send']);
    Route::post('/otp/verify', [SellerOtpController::class, 'verify']);
    Route::post('/register', [SellerAuthController::class, 'register']);
    Route::post('/login', [SellerAuthController::class, 'login']);
    Route::post('/forgot-password', [SellerAuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [SellerAuthController::class, 'resetPassword']);

    Route::middleware([EnsureApiAccessTokenIsValid::class])->group(function () {
        Route::get('/me', [SellerAuthController::class, 'me']);
        Route::post('/profile', [SellerAuthController::class, 'updateProfile']);
        Route::post('/profile/media', [SellerAuthController::class, 'updateProfileMedia']);
        Route::get('/listings', [VehicleController::class, 'sellerIndex']);
        Route::get('/listings/analytics', [VehicleController::class, 'sellerAnalytics']);
        Route::get('/leads', [SellerLeadController::class, 'index']);
        Route::patch('/leads/{inquiry}/status', [SellerLeadController::class, 'updateStatus']);
        Route::post('/logout', [SellerAuthController::class, 'logout']);
    });
});

Route::prefix('auth/admin')->group(function () {
    Route::post('/login', [AdminAuthController::class, 'login']);

    Route::middleware([EnsureApiAccessTokenIsValid::class])->group(function () {
        Route::get('/me', [AdminAuthController::class, 'me']);
        Route::post('/logout', [AdminAuthController::class, 'logout']);
        Route::patch('/sellers/{seller}/status', [SellerAuthController::class, 'updateApproval']);
        Route::get('/vehicle-catalog', [AdminVehicleCatalogController::class, 'index']);
        Route::post('/vehicle-categories', [AdminVehicleCatalogController::class, 'storeCategory']);
        Route::post('/vehicle-subcategories', [AdminVehicleCatalogController::class, 'storeSubcategory']);
        Route::post('/vehicle-sub-subcategories', [AdminVehicleCatalogController::class, 'storeSubSubcategory']);
        Route::post('/vehicle-attributes', [AdminVehicleCatalogController::class, 'storeAttribute']);
        Route::post('/vehicles', [VehicleController::class, 'adminStore']);
    });
});

Route::prefix('auth/broker')->group(function () {
    Route::post('/login', [BrokerAuthController::class, 'login']);

    Route::middleware([EnsureApiAccessTokenIsValid::class])->group(function () {
        Route::get('/me', [BrokerAuthController::class, 'me']);
        Route::post('/logout', [BrokerAuthController::class, 'logout']);
    });
});

Route::get('/vehicle-categories', [VehicleCategoryController::class, 'index']);
Route::get('/seller-media/{seller}/{type}', [SellerMediaController::class, 'show'])->name('seller.media');

Route::get('/vehicles', [VehicleController::class, 'index']);
Route::get('/vehicles/{vehicle}', [VehicleController::class, 'show']);
Route::post('/vehicles', [VehicleController::class, 'store']);
Route::post('/vehicles/{vehicle}/interested', [VehicleController::class, 'interested']);

Route::get('/dashboards/seller/{seller}', [DashboardController::class, 'seller']);
Route::middleware([EnsureApiAccessTokenIsValid::class])->get('/dashboards/broker/{user}', [DashboardController::class, 'broker']);
Route::middleware([EnsureApiAccessTokenIsValid::class])->get('/dashboards/super-admin', [DashboardController::class, 'superAdmin']);
