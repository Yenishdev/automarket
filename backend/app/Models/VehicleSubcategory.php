<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VehicleSubcategory extends Model
{
    protected $fillable = [
        'vehicle_category_id',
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

    public function category(): BelongsTo
    {
        return $this->belongsTo(VehicleCategory::class, 'vehicle_category_id');
    }

    public function subSubcategories(): HasMany
    {
        return $this->hasMany(VehicleSubSubcategory::class, 'vehicle_subcategory_id');
    }

    public function attributes(): HasMany
    {
        return $this->hasMany(VehicleAttribute::class, 'vehicle_subcategory_id');
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'subcategory_id');
    }
}
