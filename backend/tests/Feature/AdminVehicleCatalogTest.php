<?php

namespace Tests\Feature;

use App\Models\ApiAccessToken;
use App\Models\Seller;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\VehicleAttribute;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminVehicleCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_create_product_with_hierarchical_catalog_and_attributes(): void
    {
        $category = VehicleCategory::query()->create([
            'name' => 'Vehicles',
            'slug' => 'vehicles',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $subcategory = VehicleSubcategory::query()->create([
            'vehicle_category_id' => $category->id,
            'name' => 'Cars',
            'slug' => 'cars',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $leafCategory = VehicleSubSubcategory::query()->create([
            'vehicle_subcategory_id' => $subcategory->id,
            'name' => 'Sedan',
            'slug' => 'sedan',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $attribute = VehicleAttribute::query()->create([
            'vehicle_category_id' => $category->id,
            'name' => 'Mileage',
            'slug' => 'mileage',
            'input_type' => 'number',
            'value_type' => 'number',
            'unit' => 'km',
            'is_required' => true,
            'is_filterable' => true,
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $seller = Seller::query()->create([
            'name' => 'Demo Seller',
            'email' => 'seller@example.com',
            'phone' => '+971500000111',
            'password' => 'password',
            'role' => 'seller',
            'status' => 'active',
        ]);

        [$admin, $token] = $this->superAdminWithToken();

        $catalog = $this->withToken($token)->getJson('/api/auth/admin/vehicle-catalog');
        $catalog
            ->assertOk()
            ->assertJsonPath('stats.categories', 1)
            ->assertJsonPath('categories.0.slug', 'vehicles');

        $response = $this->withToken($token)->postJson('/api/auth/admin/vehicles', [
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'subcategory_id' => $subcategory->id,
            'sub_subcategory_id' => $leafCategory->id,
            'title' => 'Toyota Camry SE 2021',
            'make' => 'Toyota',
            'model' => 'Camry',
            'trim' => 'SE',
            'year' => 2021,
            'mileage' => 45000,
            'fuel_type' => 'Petrol',
            'transmission_type' => 'Automatic',
            'condition' => 'Used',
            'price' => 72000,
            'currency' => 'AED',
            'status' => 'published',
            'attribute_values' => [
                [
                    'attribute_id' => $attribute->id,
                    'value' => 45000,
                ],
            ],
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('category.slug', 'vehicles')
            ->assertJsonPath('subcategory.slug', 'cars')
            ->assertJsonPath('subSubcategory.slug', 'sedan');

        $this->assertDatabaseHas('vehicles', [
            'seller_id' => $seller->id,
            'category_id' => $category->id,
            'subcategory_id' => $subcategory->id,
            'sub_subcategory_id' => $leafCategory->id,
            'status' => 'published',
        ]);

        $this->assertDatabaseHas('vehicle_attribute_values', [
            'vehicle_attribute_id' => $attribute->id,
        ]);
    }

    public function test_non_admin_cannot_access_admin_catalog_endpoints(): void
    {
        $user = User::query()->create([
            'name' => 'Broker User',
            'email' => 'broker@example.com',
            'password' => 'password',
            'role' => 'broker',
            'status' => 'active',
        ]);

        $plainToken = 'broker-test-token';
        $token = ApiAccessToken::query()->create([
            'user_id' => $user->id,
            'name' => 'broker-test',
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => now()->addHour(),
        ]);

        $this->withToken($token->id.'|'.$plainToken)
            ->getJson('/api/auth/admin/vehicle-catalog')
            ->assertForbidden();
    }

    private function superAdminWithToken(): array
    {
        $user = User::query()->create([
            'name' => 'Super Admin',
            'email' => 'admin@example.com',
            'password' => 'password',
            'role' => 'super_admin',
            'status' => 'active',
        ]);

        $plainToken = 'admin-test-token';
        $token = ApiAccessToken::query()->create([
            'user_id' => $user->id,
            'name' => 'admin-test',
            'token_hash' => hash('sha256', $plainToken),
            'expires_at' => now()->addHour(),
        ]);

        return [$user, $token->id.'|'.$plainToken];
    }
}
