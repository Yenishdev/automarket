<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable([
    'name',
    'email',
    'password',
    'role',
    'phone',
    'social_media_contact',
    'status',
    'last_login_at',
    'last_login_ip',
    'last_login_user_agent',
    'last_login_device',
])]
#[Hidden(['password', 'remember_token'])]
class Influencer extends Authenticatable
{
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function apiAccessTokens(): MorphMany
    {
        return $this->morphMany(ApiAccessToken::class, 'tokenable');
    }
}
