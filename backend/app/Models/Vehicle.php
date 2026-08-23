<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use App\Models\VehicleAttributeValue;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;

class Vehicle extends Model
{
    protected $fillable = [
        'seller_id',
        'broker_id',
        'category_id',
        'subcategory_id',
        'sub_subcategory_id',
        'title',
        'make',
        'model',
        'trim',
        'year',
        'vin',
        'stock_number',
        'mileage',
        'engine',
        'cylinders',
        'fuel_type',
        'transmission_type',
        'drive_type',
        'body_type',
        'exterior_color',
        'interior_color',
        'seats',
        'condition',
        'starts',
        'drives',
        'keys',
        'airbags',
        'primary_damage',
        'secondary_damage',
        'mechanical_notes',
        'description',
        'price',
        'currency',
        'is_fixed_price',
        'export_price',
        'recovery_available',
        'recovery_price',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'mileage' => 'integer',
            'cylinders' => 'integer',
            'seats' => 'integer',
            'price' => 'decimal:2',
            'is_fixed_price' => 'boolean',
            'export_price' => 'decimal:2',
            'recovery_available' => 'boolean',
            'recovery_price' => 'decimal:2',
        ];
    }

    protected $appends = ['primary_photo_url'];

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class, 'seller_id');
    }

    public function broker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'broker_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(VehicleCategory::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(VehicleSubcategory::class, 'subcategory_id');
    }

    public function subSubcategory(): BelongsTo
    {
        return $this->belongsTo(VehicleSubSubcategory::class, 'sub_subcategory_id');
    }

    public function photos(): HasMany
    {
        return $this->hasMany(VehiclePhoto::class)->orderBy('sort_order');
    }

    public function attributeValues(): HasMany
    {
        return $this->hasMany(VehicleAttributeValue::class);
    }

    public function inquiries(): HasMany
    {
        return $this->hasMany(VehicleInquiry::class);
    }

    public function getPrimaryPhotoUrlAttribute(): ?string
    {
        $photo = $this->photos->firstWhere('is_primary', true) ?? $this->photos->first();

        return $photo ? Storage::disk('public')->url($photo->path) : null;
    }
}
