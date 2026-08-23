<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VehicleSubSubcategory extends Model
{
    protected $fillable = [
        'vehicle_subcategory_id',
        'name',
        'slug',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(VehicleSubcategory::class, 'vehicle_subcategory_id');
    }

    public function attributes(): HasMany
    {
        return $this->hasMany(VehicleAttribute::class, 'vehicle_sub_subcategory_id');
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'sub_subcategory_id');
    }
}
