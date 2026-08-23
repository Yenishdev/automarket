<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VehicleCategory extends Model
{
    protected $fillable = [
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

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'category_id');
    }

    public function subcategories(): HasMany
    {
        return $this->hasMany(VehicleSubcategory::class, 'vehicle_category_id');
    }

    public function attributes(): HasMany
    {
        return $this->hasMany(VehicleAttribute::class, 'vehicle_category_id');
    }
}
