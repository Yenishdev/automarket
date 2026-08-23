<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VehicleAttribute extends Model
{
    protected $fillable = [
        'vehicle_category_id',
        'vehicle_subcategory_id',
        'vehicle_sub_subcategory_id',
        'name',
        'slug',
        'input_type',
        'value_type',
        'options',
        'unit',
        'is_required',
        'is_filterable',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'is_required' => 'boolean',
            'is_filterable' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(VehicleCategory::class, 'vehicle_category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(VehicleSubcategory::class, 'vehicle_subcategory_id');
    }

    public function subSubcategory(): BelongsTo
    {
        return $this->belongsTo(VehicleSubSubcategory::class, 'vehicle_sub_subcategory_id');
    }

    public function values(): HasMany
    {
        return $this->hasMany(VehicleAttributeValue::class, 'vehicle_attribute_id');
    }
}
