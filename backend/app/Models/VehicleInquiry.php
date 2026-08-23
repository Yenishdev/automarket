<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VehicleInquiry extends Model
{
    protected $fillable = [
        'vehicle_id',
        'seller_id',
        'customer_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'customer_country',
        'message',
        'source',
        'status',
    ];

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(AppUser::class, 'customer_id');
    }
}
