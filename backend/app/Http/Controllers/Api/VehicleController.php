<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Seller;
use App\Models\VehicleInquiry;
use App\Models\Vehicle;
use App\Models\VehicleAttribute;
use App\Models\VehicleAttributeValue;
use App\Models\VehicleCategory;
use App\Models\VehiclePhoto;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class VehicleController extends Controller
{
    public function sellerIndex(Request $request)
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller, 403, 'Seller access required.');

        $data = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['all', 'draft', 'pending_review', 'published', 'sold', 'rejected'])],
            'sort' => ['nullable', Rule::in(['title', 'status', 'year', 'mileage', 'price', 'inquiries_count', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $search = trim((string) ($data['search'] ?? ''));
        $status = $data['status'] ?? 'all';
        $sort = $data['sort'] ?? 'created_at';
        $direction = $data['direction'] ?? 'desc';

        $baseQuery = Vehicle::query()->where('seller_id', $seller->getKey());
        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $listings = $baseQuery
            ->with(['category:id,name,slug', 'subcategory:id,name,slug', 'subSubcategory:id,name,slug', 'photos'])
            ->withCount('inquiries')
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('make', 'like', "%{$search}%")
                        ->orWhere('model', 'like', "%{$search}%")
                        ->orWhere('stock_number', 'like', "%{$search}%")
                        ->orWhere('vin', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->orderBy('id', 'desc')
            ->paginate($data['per_page'] ?? 24)
            ->withQueryString();

        return response()->json([
            'data' => $listings->items(),
            'meta' => [
                'current_page' => $listings->currentPage(),
                'last_page' => $listings->lastPage(),
                'per_page' => $listings->perPage(),
                'total' => $listings->total(),
            ],
            'status_counts' => [
                'all' => (int) $statusCounts->sum(),
                'published' => (int) ($statusCounts['published'] ?? 0),
                'pending_review' => (int) ($statusCounts['pending_review'] ?? 0),
                'draft' => (int) ($statusCounts['draft'] ?? 0),
                'sold' => (int) ($statusCounts['sold'] ?? 0),
                'rejected' => (int) ($statusCounts['rejected'] ?? 0),
            ],
        ]);
    }

    public function sellerAnalytics(Request $request)
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller, 403, 'Seller access required.');

        $data = $request->validate([
            'timeframe' => ['nullable', Rule::in(['today', 'week', 'month', 'year'])],
        ]);
        $timeframe = $data['timeframe'] ?? 'week';
        [$periodStart, $periodEnd, $bucketUnit] = $this->analyticsPeriod($timeframe);

        $vehicles = Vehicle::query()
            ->where('seller_id', $seller->getKey())
            ->where(function ($query) use ($periodStart, $periodEnd): void {
                $query
                    ->whereBetween('created_at', [$periodStart, $periodEnd])
                    ->orWhere(function ($query) use ($periodStart, $periodEnd): void {
                        $query
                            ->where('status', 'sold')
                            ->whereBetween('updated_at', [$periodStart, $periodEnd]);
                    });
            })
            ->get(['id', 'status', 'price', 'created_at', 'updated_at']);
        $inquiries = VehicleInquiry::query()
            ->where('seller_id', $seller->getKey())
            ->whereBetween('created_at', [$periodStart, $periodEnd])
            ->get(['id', 'created_at']);
        $statusCounts = Vehicle::query()
            ->where('seller_id', $seller->getKey())
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return response()->json([
            'overall' => $this->listingAnalytics($seller),
            'timeframe' => $timeframe,
            'period' => [
                'from' => $periodStart->toIso8601String(),
                'to' => $periodEnd->toIso8601String(),
            ],
            'metrics' => $this->listingAnalytics($seller, $periodStart),
            'status_breakdown' => [
                'published' => (int) ($statusCounts['published'] ?? 0),
                'pending_review' => (int) ($statusCounts['pending_review'] ?? 0),
                'draft' => (int) ($statusCounts['draft'] ?? 0),
                'sold' => (int) ($statusCounts['sold'] ?? 0),
                'rejected' => (int) ($statusCounts['rejected'] ?? 0),
            ],
            'trend' => $this->analyticsTrend($vehicles, $inquiries, $periodStart, $periodEnd, $bucketUnit),
        ]);
    }

    private function analyticsPeriod(string $timeframe): array
    {
        $now = Carbon::now();

        return match ($timeframe) {
            'today' => [$now->copy()->startOfDay(), $now->copy()->endOfDay(), 'hour'],
            'month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth(), 'day'],
            'year' => [$now->copy()->startOfYear(), $now->copy()->endOfYear(), 'month'],
            default => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek(), 'day'],
        };
    }

    private function analyticsTrend($vehicles, $inquiries, Carbon $start, Carbon $end, string $unit): array
    {
        $points = [];
        $cursor = $start->copy();

        while ($cursor->lte($end)) {
            $next = match ($unit) {
                'hour' => $cursor->copy()->addHours(4),
                'month' => $cursor->copy()->addMonth(),
                default => $cursor->copy()->addDay(),
            };
            $bucketEnd = $next->lte($end) ? $next : $end->copy()->addSecond();
            $created = $vehicles->filter(fn (Vehicle $vehicle) => $vehicle->created_at->gte($cursor) && $vehicle->created_at->lt($bucketEnd));
            $sold = $vehicles->filter(fn (Vehicle $vehicle) => $vehicle->status === 'sold' && $vehicle->updated_at->gte($cursor) && $vehicle->updated_at->lt($bucketEnd));
            $bucketInquiries = $inquiries->filter(fn (VehicleInquiry $inquiry) => $inquiry->created_at->gte($cursor) && $inquiry->created_at->lt($bucketEnd));

            $points[] = [
                'label' => match ($unit) {
                    'hour' => $cursor->format('H:i'),
                    'month' => $cursor->format('M'),
                    default => $cursor->format($start->isSameMonth($end) ? 'j M' : 'D'),
                },
                'listings' => $created->count(),
                'inquiries' => $bucketInquiries->count(),
                'sold' => $sold->count(),
                'revenue' => (float) $sold->sum('price'),
            ];

            $cursor = $next;
        }

        return $points;
    }

    private function listingAnalytics(Seller $seller, ?Carbon $from = null): array
    {
        $vehicles = Vehicle::query()->where('seller_id', $seller->getKey());
        $inquiries = VehicleInquiry::query()->where('seller_id', $seller->getKey());
        $soldVehicles = (clone $vehicles)->where('status', 'sold');

        if ($from) {
            $vehicles->where('created_at', '>=', $from);
            $inquiries->where('created_at', '>=', $from);
            $soldVehicles->where('updated_at', '>=', $from);
        }

        $vehicleStats = $vehicles
            ->selectRaw("COUNT(*) as listings")
            ->selectRaw("SUM(CASE WHEN status != 'sold' THEN 1 ELSE 0 END) as active")
            ->selectRaw("SUM(CASE WHEN status = 'pending_review' THEN 1 ELSE 0 END) as pending")
            ->first();
        $soldStats = $soldVehicles
            ->selectRaw('COUNT(*) as sold')
            ->selectRaw('COALESCE(SUM(price), 0) as revenue')
            ->first();

        return [
            'listings' => (int) ($vehicleStats->listings ?? 0),
            'active' => (int) ($vehicleStats->active ?? 0),
            'pending' => (int) ($vehicleStats->pending ?? 0),
            'sold' => (int) ($soldStats->sold ?? 0),
            'inquiries' => $inquiries->count(),
            'revenue' => (float) ($soldStats->revenue ?? 0),
        ];
    }

    public function index()
    {
        return Vehicle::query()
            ->with(['seller:id,name,company_name,role', 'category:id,name,slug', 'subcategory:id,name,slug', 'subSubcategory:id,name,slug', 'photos'])
            ->latest()
            ->paginate(12);
    }

    public function show(Vehicle $vehicle)
    {
        return $vehicle->load(['seller:id,name,company_name,role', 'broker:id,name,company_name,role', 'category', 'subcategory', 'subSubcategory', 'photos', 'attributeValues.attribute']);
    }

    public function interested(Request $request, Vehicle $vehicle)
    {
        $data = $request->validate([
            'customer_id' => ['nullable', 'integer', 'exists:app_users,id'],
            'customer_name' => ['nullable', 'string', 'max:255'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:50'],
            'customer_country' => ['nullable', 'string', 'max:100'],
            'message' => ['nullable', 'string', 'max:2000'],
            'source' => ['nullable', 'string', 'max:100'],
        ]);

        $inquiry = VehicleInquiry::query()->create([
            'vehicle_id' => $vehicle->id,
            'seller_id' => $vehicle->seller_id,
            'customer_id' => $data['customer_id'] ?? null,
            'customer_name' => $data['customer_name'] ?? null,
            'customer_email' => $data['customer_email'] ?? null,
            'customer_phone' => $data['customer_phone'] ?? null,
            'customer_country' => $data['customer_country'] ?? null,
            'message' => $data['message'] ?? null,
            'source' => $data['source'] ?? 'interested_button',
            'status' => 'new',
        ]);

        return response()->json([
            'message' => 'Inquiry recorded successfully.',
            'inquiry' => $inquiry,
        ], 201);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'seller_id' => ['nullable', 'integer', Rule::exists('sellers', 'id')],
            'broker_id' => ['nullable', 'integer', Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', 'broker'))],
            'category_id' => ['required', 'integer', Rule::exists('vehicle_categories', 'id')],
            'subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_subcategories', 'id')],
            'sub_subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_sub_subcategories', 'id')],
            'title' => ['required', 'string', 'max:255'],
            'make' => ['required', 'string', 'max:100'],
            'model' => ['required', 'string', 'max:100'],
            'trim' => ['nullable', 'string', 'max:100'],
            'year' => ['required', 'integer', 'min:1950', 'max:' . (int) now()->addYear()->format('Y')],
            'vin' => ['nullable', 'string', 'max:32'],
            'stock_number' => ['nullable', 'string', 'max:50'],
            'mileage' => ['nullable', 'integer', 'min:0'],
            'engine' => ['nullable', 'string', 'max:100'],
            'cylinders' => ['nullable', 'integer', 'min:0', 'max:16'],
            'fuel_type' => ['nullable', 'string', 'max:50'],
            'transmission_type' => ['nullable', 'string', 'max:50'],
            'drive_type' => ['nullable', 'string', 'max:50'],
            'body_type' => ['nullable', 'string', 'max:50'],
            'exterior_color' => ['nullable', 'string', 'max:50'],
            'interior_color' => ['nullable', 'string', 'max:50'],
            'seats' => ['nullable', 'integer', 'min:1', 'max:20'],
            'condition' => ['nullable', 'string', 'max:100'],
            'starts' => ['nullable', 'string', 'max:50'],
            'drives' => ['nullable', 'string', 'max:50'],
            'keys' => ['nullable', 'string', 'max:50'],
            'airbags' => ['nullable', 'string', 'max:50'],
            'primary_damage' => ['nullable', 'string', 'max:100'],
            'secondary_damage' => ['nullable', 'string', 'max:100'],
            'mechanical_notes' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', 'string', 'max:10'],
            'is_fixed_price' => ['boolean'],
            'export_price' => ['nullable', 'numeric', 'min:0'],
            'recovery_available' => ['boolean'],
            'recovery_price' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', Rule::in(['draft', 'pending_review', 'published', 'sold'])],
            'attribute_values' => ['nullable', 'array'],
            'attribute_values.*.attribute_id' => ['required_with:attribute_values', 'integer', Rule::exists('vehicle_attributes', 'id')],
            'attribute_values.*.value' => ['nullable'],
            'photos' => ['nullable', 'array'],
            'photos.*' => ['file', 'image', 'max:5120'],
        ]);

        if (empty($data['seller_id']) && empty($data['broker_id'])) {
            abort(422, 'Either seller_id or broker_id is required.');
        }

        if (! empty($data['subcategory_id'])) {
            $subcategory = VehicleSubcategory::query()->findOrFail($data['subcategory_id']);

            if ((int) $subcategory->vehicle_category_id !== (int) $data['category_id']) {
                throw ValidationException::withMessages([
                    'subcategory_id' => ['The selected subcategory does not belong to the selected category.'],
                ]);
            }
        }

        if (! empty($data['sub_subcategory_id'])) {
            $subSubcategory = VehicleSubSubcategory::query()->with('subcategory')->findOrFail($data['sub_subcategory_id']);

            if (
                ! $data['subcategory_id'] ||
                (int) $subSubcategory->vehicle_subcategory_id !== (int) $data['subcategory_id']
            ) {
                throw ValidationException::withMessages([
                    'sub_subcategory_id' => ['The selected sub-subcategory does not belong to the selected subcategory.'],
                ]);
            }
        }

        $vehicle = DB::transaction(function () use ($data, $request) {
            $attributeValues = $data['attribute_values'] ?? [];
            unset($data['photos'], $data['attribute_values']);

            $vehicle = Vehicle::create([
                ...$data,
                'is_fixed_price' => $request->boolean('is_fixed_price', true),
                'recovery_available' => $request->boolean('recovery_available', false),
                'status' => $data['status'] ?? 'draft',
            ]);

            $this->syncAttributeValues($vehicle, $attributeValues, (int) $data['category_id'], $data['subcategory_id'] ?? null, $data['sub_subcategory_id'] ?? null);

            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $index => $photo) {
                    $path = $photo->store('vehicles/' . $vehicle->id, 'public');

                    VehiclePhoto::create([
                        'vehicle_id' => $vehicle->id,
                        'path' => $path,
                        'caption' => null,
                        'is_primary' => $index === 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            return $this->loadVehicleGraph($vehicle);
        });

        return response()->json($vehicle, 201);
    }

    public function adminStore(Request $request)
    {
        $data = $request->validate([
            'seller_id' => ['required', 'integer', Rule::exists('sellers', 'id')],
            'broker_id' => ['nullable', 'integer', Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', 'broker'))],
            'category_id' => ['required', 'integer', Rule::exists('vehicle_categories', 'id')],
            'subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_subcategories', 'id')],
            'sub_subcategory_id' => ['nullable', 'integer', Rule::exists('vehicle_sub_subcategories', 'id')],
            'title' => ['required', 'string', 'max:255'],
            'make' => ['required', 'string', 'max:100'],
            'model' => ['required', 'string', 'max:100'],
            'trim' => ['nullable', 'string', 'max:100'],
            'year' => ['required', 'integer', 'min:1950', 'max:' . (int) now()->addYear()->format('Y')],
            'vin' => ['nullable', 'string', 'max:32'],
            'stock_number' => ['nullable', 'string', 'max:50'],
            'mileage' => ['nullable', 'integer', 'min:0'],
            'engine' => ['nullable', 'string', 'max:100'],
            'cylinders' => ['nullable', 'integer', 'min:0', 'max:16'],
            'fuel_type' => ['nullable', 'string', 'max:50'],
            'transmission_type' => ['nullable', 'string', 'max:50'],
            'drive_type' => ['nullable', 'string', 'max:50'],
            'body_type' => ['nullable', 'string', 'max:50'],
            'exterior_color' => ['nullable', 'string', 'max:50'],
            'interior_color' => ['nullable', 'string', 'max:50'],
            'seats' => ['nullable', 'integer', 'min:1', 'max:20'],
            'condition' => ['nullable', 'string', 'max:100'],
            'starts' => ['nullable', 'string', 'max:50'],
            'drives' => ['nullable', 'string', 'max:50'],
            'keys' => ['nullable', 'string', 'max:50'],
            'airbags' => ['nullable', 'string', 'max:50'],
            'primary_damage' => ['nullable', 'string', 'max:100'],
            'secondary_damage' => ['nullable', 'string', 'max:100'],
            'mechanical_notes' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', 'string', 'max:10'],
            'is_fixed_price' => ['boolean'],
            'export_price' => ['nullable', 'numeric', 'min:0'],
            'recovery_available' => ['boolean'],
            'recovery_price' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', Rule::in(['draft', 'pending_review', 'published', 'sold'])],
            'attribute_values' => ['nullable', 'array'],
            'attribute_values.*.attribute_id' => ['required_with:attribute_values', 'integer', Rule::exists('vehicle_attributes', 'id')],
            'attribute_values.*.value' => ['nullable'],
            'photos' => ['nullable', 'array'],
            'photos.*' => ['file', 'image', 'max:5120'],
        ]);

        $subcategory = null;
        if (! empty($data['subcategory_id'])) {
            $subcategory = VehicleSubcategory::query()->findOrFail($data['subcategory_id']);

            if ((int) $subcategory->vehicle_category_id !== (int) $data['category_id']) {
                throw ValidationException::withMessages([
                    'subcategory_id' => ['The selected subcategory does not belong to the selected category.'],
                ]);
            }
        }

        if (! empty($data['sub_subcategory_id'])) {
            $subSubcategory = VehicleSubSubcategory::query()->findOrFail($data['sub_subcategory_id']);

            if (
                ! $subcategory ||
                (int) $subSubcategory->vehicle_subcategory_id !== (int) $subcategory->id
            ) {
                throw ValidationException::withMessages([
                    'sub_subcategory_id' => ['The selected sub-subcategory does not belong to the selected subcategory.'],
                ]);
            }
        }

        $vehicle = DB::transaction(function () use ($data, $request) {
            $attributeValues = $data['attribute_values'] ?? [];
            unset($data['photos'], $data['attribute_values']);

            $vehicle = Vehicle::create([
                ...$data,
                'is_fixed_price' => $request->boolean('is_fixed_price', true),
                'recovery_available' => $request->boolean('recovery_available', false),
                'status' => $data['status'] ?? 'draft',
            ]);

            $this->syncAttributeValues($vehicle, $attributeValues, (int) $data['category_id'], $data['subcategory_id'] ?? null, $data['sub_subcategory_id'] ?? null);

            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $index => $photo) {
                    $path = $photo->store('vehicles/' . $vehicle->id, 'public');

                    VehiclePhoto::create([
                        'vehicle_id' => $vehicle->id,
                        'path' => $path,
                        'caption' => null,
                        'is_primary' => $index === 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            return $this->loadVehicleGraph($vehicle);
        });

        return response()->json($vehicle, 201);
    }

    private function syncAttributeValues(Vehicle $vehicle, array $attributeValues, int $categoryId, ?int $subcategoryId, ?int $subSubcategoryId): void
    {
        if ($attributeValues === []) {
            return;
        }

        $allowedAttributes = VehicleAttribute::query()
            ->where('is_active', true)
            ->where(function ($query) use ($categoryId, $subcategoryId, $subSubcategoryId): void {
                $query
                    ->whereNull('vehicle_category_id')
                    ->whereNull('vehicle_subcategory_id')
                    ->whereNull('vehicle_sub_subcategory_id')
                    ->orWhere(function ($query) use ($categoryId): void {
                        $query
                            ->where('vehicle_category_id', $categoryId)
                            ->whereNull('vehicle_subcategory_id')
                            ->whereNull('vehicle_sub_subcategory_id');
                    })
                    ->orWhere(function ($query) use ($categoryId, $subcategoryId): void {
                        if (! $subcategoryId) {
                            $query->whereRaw('1 = 0');

                            return;
                        }

                        $query
                            ->where('vehicle_category_id', $categoryId)
                            ->where('vehicle_subcategory_id', $subcategoryId)
                            ->whereNull('vehicle_sub_subcategory_id');
                    })
                    ->orWhere(function ($query) use ($categoryId, $subcategoryId, $subSubcategoryId): void {
                        if (! $subcategoryId || ! $subSubcategoryId) {
                            $query->whereRaw('1 = 0');

                            return;
                        }

                        $query
                            ->where('vehicle_category_id', $categoryId)
                            ->where('vehicle_subcategory_id', $subcategoryId)
                            ->where('vehicle_sub_subcategory_id', $subSubcategoryId);
                    });
            })
            ->get()
            ->keyBy('id');

        foreach ($attributeValues as $attributeValue) {
            $attributeId = (int) ($attributeValue['attribute_id'] ?? 0);
            $attribute = $allowedAttributes->get($attributeId);

            if (! $attribute) {
                throw ValidationException::withMessages([
                    'attribute_values' => ['One or more attributes are not allowed for the selected vehicle hierarchy.'],
                ]);
            }

            $value = $attributeValue['value'] ?? null;
            if ($attribute->is_required && $this->isEmptyAttributeValue($value)) {
                throw ValidationException::withMessages([
                    "attribute_values.$attributeId" => ["The {$attribute->name} attribute is required."],
                ]);
            }

            if (is_array($attribute->options) && in_array($attribute->input_type, ['select', 'radio'], true) && $value !== null && $value !== '') {
                $normalizedValue = is_scalar($value) ? (string) $value : null;
                $allowedOptions = collect($attribute->options)
                    ->flatten()
                    ->filter(fn ($option) => is_scalar($option))
                    ->map(fn ($option) => (string) $option)
                    ->all();

                if ($normalizedValue === null || ! in_array($normalizedValue, $allowedOptions, true)) {
                    throw ValidationException::withMessages([
                        "attribute_values.$attributeId" => ["The selected value is invalid for {$attribute->name}."],
                    ]);
                }
            }

            VehicleAttributeValue::query()->updateOrCreate(
                [
                    'vehicle_id' => $vehicle->id,
                    'vehicle_attribute_id' => $attribute->id,
                ],
                [
                    'value' => $value,
                ],
            );
        }
    }

    private function isEmptyAttributeValue(mixed $value): bool
    {
        if ($value === null) {
            return true;
        }

        if (is_string($value)) {
            return trim($value) === '';
        }

        if (is_array($value)) {
            return $value === [];
        }

        return false;
    }

    private function loadVehicleGraph(Vehicle $vehicle): Vehicle
    {
        return $vehicle->load(['seller', 'broker', 'category', 'subcategory', 'subSubcategory', 'photos', 'attributeValues.attribute']);
    }
}
