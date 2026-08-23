<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VehicleAttributeValue extends Model
{
    protected $fillable = [
        'vehicle_id',
        'vehicle_attribute_id',
        'value',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'array',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function attribute(): BelongsTo
    {
        return $this->belongsTo(VehicleAttribute::class, 'vehicle_attribute_id');
    }
}
