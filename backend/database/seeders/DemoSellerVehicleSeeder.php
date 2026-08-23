<?php

namespace Database\Seeders;

use App\Models\Seller;
use App\Models\Vehicle;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Database\Seeder;

class DemoSellerVehicleSeeder extends Seeder
{
    public function run(): void
    {
        $seller = Seller::query()->where('email', 'shamyradovyenish66@gmail.com')->firstOrFail();
        $categoryId = VehicleCategory::query()->where('slug', 'vehicles')->value('id');
        $subcategoryId = VehicleSubcategory::query()->where('slug', 'cars')->value('id');
        $leafCategories = VehicleSubSubcategory::query()->pluck('id', 'slug');
        $vehicles = [
            [
                'sub_subcategory' => 'sedan',
                'stock_number' => 'DM-CAM-2021-001',
                'title' => 'Toyota Camry SE 2021',
                'make' => 'Toyota',
                'model' => 'Camry',
                'trim' => 'SE',
                'year' => 2021,
                'mileage' => 45000,
                'exterior_color' => 'Pearl White',
                'fuel_type' => 'Petrol',
                'transmission_type' => 'Automatic',
                'condition' => 'Used',
                'price' => 72000,
                'status' => 'published',
            ],
            [
                'sub_subcategory' => 'suv',
                'stock_number' => 'DM-PAT-2020-002',
                'title' => 'Nissan Patrol Platinum 2020',
                'make' => 'Nissan',
                'model' => 'Patrol',
                'trim' => 'Platinum',
                'year' => 2020,
                'mileage' => 80000,
                'exterior_color' => 'Black',
                'fuel_type' => 'Petrol',
                'transmission_type' => 'Automatic',
                'condition' => 'Used',
                'price' => 118000,
                'status' => 'published',
            ],
            [
                'sub_subcategory' => 'suv',
                'stock_number' => 'DM-BMW-2019-003',
                'title' => 'BMW X5 xDrive40i 2019',
                'make' => 'BMW',
                'model' => 'X5',
                'trim' => 'xDrive40i',
                'year' => 2019,
                'mileage' => 65000,
                'exterior_color' => 'Mineral Grey',
                'fuel_type' => 'Petrol',
                'transmission_type' => 'Automatic',
                'condition' => 'Used',
                'price' => 155000,
                'status' => 'pending_review',
            ],
            [
                'sub_subcategory' => 'sedan',
                'stock_number' => 'DM-LEX-2022-004',
                'title' => 'Lexus ES 350 2022',
                'make' => 'Lexus',
                'model' => 'ES 350',
                'trim' => 'Premium',
                'year' => 2022,
                'mileage' => 30000,
                'exterior_color' => 'Sonic Silver',
                'fuel_type' => 'Petrol',
                'transmission_type' => 'Automatic',
                'condition' => 'Used',
                'price' => 95000,
                'status' => 'pending_review',
            ],
            [
                'sub_subcategory' => 'suv',
                'stock_number' => 'DM-TUC-2021-005',
                'title' => 'Hyundai Tucson Premium 2021',
                'make' => 'Hyundai',
                'model' => 'Tucson',
                'trim' => 'Premium',
                'year' => 2021,
                'mileage' => 40000,
                'exterior_color' => 'Deep Sea Blue',
                'fuel_type' => 'Petrol',
                'transmission_type' => 'Automatic',
                'condition' => 'Used',
                'price' => 68000,
                'status' => 'sold',
            ],
        ];

        foreach ($vehicles as $vehicle) {
            $leafCategory = $vehicle['sub_subcategory'];
            unset($vehicle['sub_subcategory']);

            Vehicle::query()->updateOrCreate(
                ['seller_id' => $seller->id, 'stock_number' => $vehicle['stock_number']],
                [
                    ...$vehicle,
                    'category_id' => $categoryId,
                    'subcategory_id' => $subcategoryId,
                    'sub_subcategory_id' => $leafCategories[$leafCategory],
                    'currency' => 'AED',
                    'is_fixed_price' => true,
                    'description' => 'Seller inventory sample vehicle for the UAE Auto Bazaar workspace.',
                ],
            );
        }
    }
}
