<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VehicleAttribute;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminVehicleCatalogController extends Controller
{
    public function index(Request $request)
    {
        $this->ensureSuperAdmin($request);

        return response()->json([
            'categories' => VehicleCategory::query()
                ->with([
                    'attributes:id,vehicle_category_id,vehicle_subcategory_id,vehicle_sub_subcategory_id,name,slug,input_type,value_type,options,unit,is_required,is_filterable,is_active,sort_order',
                    'subcategories' => fn ($query) => $query
                        ->where('is_active', true)
                        ->orderBy('sort_order')
                        ->orderBy('name')
                        ->with([
                            'attributes:id,vehicle_category_id,vehicle_subcategory_id,vehicle_sub_subcategory_id,name,slug,input_type,value_type,options,unit,is_required,is_filterable,is_active,sort_order',
                            'subSubcategories' => fn ($query) => $query
                                ->where('is_active', true)
                                ->orderBy('sort_order')
                                ->orderBy('name')
                                ->with(['attributes']),
                        ]),
                ])
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(),
            'stats' => [
                'categories' => VehicleCategory::count(),
                'subcategories' => VehicleSubcategory::count(),
                'sub_subcategories' => VehicleSubSubcategory::count(),
                'attributes' => VehicleAttribute::count(),
            ],
        ]);
    }

    public function storeCategory(Request $request)
    {
        $this->ensureSuperAdmin($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('vehicle_categories', 'slug')],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $category = VehicleCategory::query()->create([
            'name' => $data['name'],
            'slug' => $data['slug'] ?? Str::slug($data['name']),
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json($category, 201);
    }

    public function storeSubcategory(Request $request)
    {
        $this->ensureSuperAdmin($request);

        $data = $request->validate([
            'vehicle_category_id' => ['required', 'integer', Rule::exists('vehicle_categories', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('vehicle_subcategories', 'slug')],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $subcategory = VehicleSubcategory::query()->create([
            'vehicle_category_id' => $data['vehicle_category_id'],
            'name' => $data['name'],
            'slug' => $data['slug'] ?? Str::slug($data['name']),
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json($subcategory, 201);
    }

    public function storeSubSubcategory(Request $request)
    {
        $this->ensureSuperAdmin($request);

        $data = $request->validate([
            'vehicle_subcategory_id' => ['required', 'integer', Rule::exists('vehicle_subcategories', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('vehicle_sub_subcategories', 'slug')],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $subSubcategory = VehicleSubSubcategory::query()->create([
            'vehicle_subcategory_id' => $data['vehicle_subcategory_id'],
            'name' => $data['name'],
            'slug' => $data['slug'] ?? Str::slug($data['name']),
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json($subSubcategory, 201);
    }

    public function storeAttribute(Request $request)
    {
        $this->ensureSuperAdmin($request);

        $data = $request->validate([
            'vehicle_category_id' => ['nullable', 'integer', Rule::exists('vehicle_categories', 'id')],
            'vehicle_subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_subcategories', 'id')],
            'vehicle_sub_subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_sub_subcategories', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('vehicle_attributes', 'slug')],
            'input_type' => ['nullable', 'string', Rule::in(['text', 'textarea', 'number', 'select', 'radio', 'checkbox', 'date'])],
            'value_type' => ['nullable', 'string', Rule::in(['text', 'number', 'boolean', 'date', 'json'])],
            'options' => ['nullable', 'array'],
            'options.*' => ['nullable'],
            'unit' => ['nullable', 'string', 'max:50'],
            'is_required' => ['nullable', 'boolean'],
            'is_filterable' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $attribute = VehicleAttribute::query()->create([
            'vehicle_category_id' => $data['vehicle_category_id'] ?? null,
            'vehicle_subcategory_id' => $data['vehicle_subcategory_id'] ?? null,
            'vehicle_sub_subcategory_id' => $data['vehicle_sub_subcategory_id'] ?? null,
            'name' => $data['name'],
            'slug' => $data['slug'] ?? Str::slug($data['name']),
            'input_type' => $data['input_type'] ?? 'text',
            'value_type' => $data['value_type'] ?? 'text',
            'options' => $data['options'] ?? null,
            'unit' => $data['unit'] ?? null,
            'is_required' => $request->boolean('is_required', false),
            'is_filterable' => $request->boolean('is_filterable', false),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        return response()->json($attribute, 201);
    }

    private function ensureSuperAdmin(Request $request): void
    {
        abort_unless($request->user()?->role === 'super_admin', 403);
    }
}
