<?php

namespace Database\Seeders;

use App\Models\AppUser;
use App\Models\Influencer;
use App\Models\Seller;
use App\Models\User;
use App\Models\VehicleAttribute;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $category = VehicleCategory::query()->updateOrCreate(
            ['slug' => 'vehicles'],
            ['name' => 'Vehicles', 'sort_order' => 1, 'is_active' => true],
        );

        $subcategories = [
            ['name' => 'Cars', 'slug' => 'cars', 'sort_order' => 1],
            ['name' => 'Tractors', 'slug' => 'tractors', 'sort_order' => 2],
            ['name' => 'Heavy Equipment', 'slug' => 'heavy-equipment', 'sort_order' => 3],
        ];

        $carSubcategory = null;
        foreach ($subcategories as $subcategoryData) {
            $subcategory = VehicleSubcategory::query()->updateOrCreate(
                ['slug' => $subcategoryData['slug']],
                [
                    ...$subcategoryData,
                    'vehicle_category_id' => $category->id,
                    'is_active' => true,
                ],
            );

            if ($subcategory->slug === 'cars') {
                $carSubcategory = $subcategory;
            }
        }

        $carLeafCategories = [
            ['name' => 'Sedan', 'slug' => 'sedan', 'sort_order' => 1],
            ['name' => 'SUV', 'slug' => 'suv', 'sort_order' => 2],
            ['name' => 'Hatchback', 'slug' => 'hatchback', 'sort_order' => 3],
        ];

        $tractorLeafCategories = [
            ['name' => 'Farm Tractor', 'slug' => 'farm-tractor', 'sort_order' => 1],
            ['name' => 'Mini Tractor', 'slug' => 'mini-tractor', 'sort_order' => 2],
        ];

        $heavyLeafCategories = [
            ['name' => 'Excavator', 'slug' => 'excavator', 'sort_order' => 1],
            ['name' => 'Loader', 'slug' => 'loader', 'sort_order' => 2],
        ];

        foreach ([
            'cars' => $carLeafCategories,
            'tractors' => $tractorLeafCategories,
            'heavy-equipment' => $heavyLeafCategories,
        ] as $subcategorySlug => $leafCategories) {
            $subcategory = VehicleSubcategory::query()->where('slug', $subcategorySlug)->first();
            if (! $subcategory) {
                continue;
            }

            foreach ($leafCategories as $leafCategory) {
                VehicleSubSubcategory::query()->updateOrCreate(
                    ['slug' => $leafCategory['slug']],
                    [
                        ...$leafCategory,
                        'vehicle_subcategory_id' => $subcategory->id,
                        'is_active' => true,
                    ],
                );
            }
        }

        $attributeSeeds = [
            ['name' => 'Mileage', 'slug' => 'mileage', 'vehicle_category_id' => $category->id, 'input_type' => 'number', 'value_type' => 'number', 'unit' => 'km', 'is_filterable' => true],
            ['name' => 'Fuel Type', 'slug' => 'fuel-type', 'vehicle_category_id' => $category->id, 'input_type' => 'select', 'value_type' => 'text', 'options' => ['Petrol', 'Diesel', 'Hybrid', 'Electric'], 'is_filterable' => true],
            ['name' => 'Transmission', 'slug' => 'transmission', 'vehicle_category_id' => $category->id, 'input_type' => 'select', 'value_type' => 'text', 'options' => ['Automatic', 'Manual', 'CVT'], 'is_filterable' => true],
            ['name' => 'Doors', 'slug' => 'doors', 'vehicle_sub_subcategory_id' => VehicleSubSubcategory::query()->where('slug', 'sedan')->value('id'), 'input_type' => 'number', 'value_type' => 'number', 'unit' => 'doors', 'is_filterable' => false],
            ['name' => 'Horsepower', 'slug' => 'horsepower', 'vehicle_subcategory_id' => VehicleSubcategory::query()->where('slug', 'tractors')->value('id'), 'input_type' => 'number', 'value_type' => 'number', 'unit' => 'hp', 'is_filterable' => true],
            ['name' => 'Operating Hours', 'slug' => 'operating-hours', 'vehicle_subcategory_id' => VehicleSubcategory::query()->where('slug', 'heavy-equipment')->value('id'), 'input_type' => 'number', 'value_type' => 'number', 'unit' => 'hours', 'is_filterable' => true],
        ];

        foreach ($attributeSeeds as $attribute) {
            VehicleAttribute::query()->updateOrCreate(
                ['slug' => $attribute['slug']],
                [
                    'name' => $attribute['name'],
                    'slug' => $attribute['slug'],
                    'vehicle_category_id' => $attribute['vehicle_category_id'] ?? null,
                    'vehicle_subcategory_id' => $attribute['vehicle_subcategory_id'] ?? null,
                    'vehicle_sub_subcategory_id' => $attribute['vehicle_sub_subcategory_id'] ?? null,
                    'input_type' => $attribute['input_type'] ?? 'text',
                    'value_type' => $attribute['value_type'] ?? 'text',
                    'options' => $attribute['options'] ?? null,
                    'unit' => $attribute['unit'] ?? null,
                    'is_required' => $attribute['is_required'] ?? false,
                    'is_filterable' => $attribute['is_filterable'] ?? false,
                    'is_active' => true,
                    'sort_order' => $attribute['sort_order'] ?? 0,
                ],
            );
        }

        User::query()->updateOrCreate(
            ['email' => 'admin@uaeautobazaar.local'],
            [
                'name' => 'Super Admin',
                'company_name' => 'UAE Auto Bazaar',
                'role' => 'super_admin',
                'status' => 'active',
                'password' => Hash::make('password'),
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'broker@uaeautobazaar.local'],
            [
                'name' => 'Broker One',
                'company_name' => 'UAE Auto Bazaar Brokerage',
                'phone' => '+971500000001',
                'social_media_contact' => '@brokerone',
                'languages' => 'English, Arabic',
                'service_price' => 1200,
                'handled_cars_count' => 48,
                'average_rating' => 4.8,
                'role' => 'broker',
                'status' => 'active',
                'password' => Hash::make('password'),
            ],
        );

        Seller::query()->updateOrCreate(
            ['email' => 'seller@uaeautobazaar.local'],
            [
                'name' => 'Showroom Owner',
                'company_name' => 'Desert Motors Showroom',
                'dealership_name' => 'Desert Motors Showroom',
                'phone' => '+971500000002',
                'social_media_contact' => '@desertmotors',
                'languages' => 'English',
                'handled_cars_count' => 0,
                'average_rating' => 0,
                'role' => 'seller',
                'status' => 'active',
                'password' => Hash::make('password'),
            ],
        );

        AppUser::query()->updateOrCreate(
            ['email' => 'user@uaeautobazaar.local'],
            [
                'name' => 'App User One',
                'phone' => '+971500000003',
                'role' => 'customer',
                'status' => 'active',
                'password' => Hash::make('password'),
            ],
        );

        Influencer::query()->updateOrCreate(
            ['email' => 'influencer@uaeautobazaar.local'],
            [
                'name' => 'Influencer One',
                'phone' => '+971500000004',
                'social_media_contact' => '@influencerone',
                'role' => 'influencer',
                'status' => 'active',
                'password' => Hash::make('password'),
            ],
        );
    }
}
