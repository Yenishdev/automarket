<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'phone',
    'company_name',
    'dealership_name',
    'social_media_contact',
    'avatar_path',
    'banner_image_path',
    'business_type',
    'country',
    'city',
    'address',
    'id_document_path',
    'passport_document_path',
    'languages',
    'service_price',
    'handled_cars_count',
    'average_rating',
    'status',
    'last_login_at',
    'last_login_ip',
    'last_login_user_agent',
    'last_login_device',
])]
#[Hidden(['password', 'remember_token'])]
class Seller extends Authenticatable
{
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'service_price' => 'decimal:2',
            'handled_cars_count' => 'integer',
            'average_rating' => 'decimal:2',
        ];
    }

    public function apiAccessTokens(): MorphMany
    {
        return $this->morphMany(ApiAccessToken::class, 'tokenable');
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'seller_id');
    }

    public function inquiries(): HasMany
    {
        return $this->hasMany(VehicleInquiry::class, 'seller_id');
    }
}
