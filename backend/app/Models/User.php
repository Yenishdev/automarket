<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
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
    'status',
    'social_media_contact',
    'dealership_name',
    'id_document_path',
    'passport_document_path',
    'languages',
    'service_price',
    'handled_cars_count',
    'average_rating',
    'last_login_at',
    'last_login_ip',
    'last_login_user_agent',
    'last_login_device',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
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

    public function brokerVehicles()
    {
        return $this->hasMany(Vehicle::class, 'broker_id');
    }

    public function apiAccessTokens(): MorphMany
    {
        return $this->morphMany(ApiAccessToken::class, 'tokenable');
    }
}
