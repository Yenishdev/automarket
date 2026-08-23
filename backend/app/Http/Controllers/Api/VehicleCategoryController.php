<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VehicleCategory;

class VehicleCategoryController extends Controller
{
    public function index()
    {
        return VehicleCategory::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->with([
                'attributes' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')->orderBy('name'),
                'subcategories' => fn ($query) => $query
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('name')
                    ->with([
                        'attributes' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')->orderBy('name'),
                        'subSubcategories' => fn ($query) => $query
                            ->where('is_active', true)
                            ->orderBy('sort_order')
                            ->orderBy('name')
                            ->with(['attributes' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')->orderBy('name')]),
                    ]),
            ])
            ->get();
    }
}
