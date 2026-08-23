<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use App\Models\VehicleInquiry;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SellerLeadController extends Controller
{
    private const STATUSES = ['new', 'contacted', 'qualified', 'converted', 'closed', 'lost'];

    public function index(Request $request)
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller, 403, 'Seller access required.');

        $data = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['all', ...self::STATUSES])],
            'sort' => ['nullable', Rule::in(['customer_name', 'status', 'source', 'created_at'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $search = trim((string) ($data['search'] ?? ''));
        $status = $data['status'] ?? 'all';
        $sort = $data['sort'] ?? 'created_at';
        $direction = $data['direction'] ?? 'desc';
        $baseQuery = VehicleInquiry::query()->where('seller_id', $seller->getKey());
        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');
        $leads = $baseQuery
            ->with([
                'vehicle' => fn ($query) => $query
                    ->select(['id', 'title', 'make', 'model', 'year', 'stock_number', 'price', 'currency', 'status'])
                    ->withCount('inquiries'),
                'customer:id,name,email,phone',
            ])
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query
                        ->where('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_email', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%")
                        ->orWhere('customer_country', 'like', "%{$search}%")
                        ->orWhereHas('customer', fn ($query) => $query
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%"))
                        ->orWhereHas('vehicle', fn ($query) => $query
                            ->where('title', 'like', "%{$search}%")
                            ->orWhere('make', 'like', "%{$search}%")
                            ->orWhere('model', 'like', "%{$search}%")
                            ->orWhere('stock_number', 'like', "%{$search}%"));
                });
            })
            ->orderBy($sort, $direction)
            ->orderBy('id', 'desc')
            ->paginate($data['per_page'] ?? 24)
            ->withQueryString();
        $vehicleSummary = VehicleInquiry::query()
            ->where('seller_id', $seller->getKey())
            ->selectRaw('vehicle_id, count(*) as leads_count')
            ->with('vehicle:id,title,make,model,year,stock_number')
            ->groupBy('vehicle_id')
            ->orderByDesc('leads_count')
            ->take(8)
            ->get();
        $countrySummary = VehicleInquiry::query()
            ->where('seller_id', $seller->getKey())
            ->selectRaw("COALESCE(customer_country, 'Unknown') as country, count(*) as leads_count")
            ->groupBy('country')
            ->orderByDesc('leads_count')
            ->take(8)
            ->get();

        return response()->json([
            'data' => $leads->items(),
            'meta' => [
                'current_page' => $leads->currentPage(),
                'last_page' => $leads->lastPage(),
                'per_page' => $leads->perPage(),
                'total' => $leads->total(),
            ],
            'status_counts' => collect(self::STATUSES)
                ->mapWithKeys(fn (string $leadStatus) => [$leadStatus => (int) ($statusCounts[$leadStatus] ?? 0)])
                ->prepend((int) $statusCounts->sum(), 'all'),
            'vehicle_summary' => $vehicleSummary,
            'country_summary' => $countrySummary,
        ]);
    }

    public function updateStatus(Request $request, VehicleInquiry $inquiry)
    {
        $seller = $request->user();

        abort_unless($seller instanceof Seller && $inquiry->seller_id === $seller->getKey(), 404);

        $data = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
        ]);
        $inquiry->update(['status' => $data['status']]);

        return response()->json([
            'message' => 'Lead status updated.',
            'lead' => $inquiry->load([
                'vehicle' => fn ($query) => $query
                    ->select(['id', 'title', 'make', 'model', 'year', 'stock_number', 'price', 'currency', 'status'])
                    ->withCount('inquiries'),
                'customer:id,name,email,phone',
            ]),
        ]);
    }
}
