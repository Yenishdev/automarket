<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppUser;
use App\Models\Influencer;
use App\Models\Seller;
use App\Models\User;
use App\Models\VehicleInquiry;
use App\Models\Vehicle;
use App\Models\VehicleAttribute;
use App\Models\VehicleCategory;
use App\Models\VehicleSubSubcategory;
use App\Models\VehicleSubcategory;
use Illuminate\Support\Collection;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function seller(Seller $seller)
    {
        abort_unless($seller->role === 'seller', 404);

        $vehicles = Vehicle::query()->where('seller_id', $seller->id);
        $inquiries = VehicleInquiry::query()->where('seller_id', $seller->id);
        $soldVehicles = (clone $vehicles)->where('status', 'sold');
        $publishedVehicles = (clone $vehicles)->where('status', 'published');
        $pendingVehicles = (clone $vehicles)->where('status', 'pending_review');
        $draftVehicles = (clone $vehicles)->where('status', 'draft');
        $activeVehicles = (clone $vehicles)->whereIn('status', ['published', 'pending_review']);
        $leadTrendStart = now()->subDays(6)->startOfDay();
        $leadTrendRows = (clone $inquiries)
            ->where('created_at', '>=', $leadTrendStart)
            ->get(['status', 'created_at']);
        $leadTrend = collect(range(0, 6))->map(function (int $offset) use ($leadTrendStart, $leadTrendRows): array {
            $date = $leadTrendStart->copy()->addDays($offset);
            $dayLeads = $leadTrendRows->filter(fn (VehicleInquiry $inquiry) => $inquiry->created_at->isSameDay($date));

            return [
                'label' => $date->format('D'),
                'date' => $date->toDateString(),
                'leads' => $dayLeads->count(),
                'new' => $dayLeads->where('status', 'new')->count(),
                'converted' => $dayLeads->where('status', 'converted')->count(),
            ];
        })->values();

        return response()->json([
            'role' => 'seller',
            'user' => [
                ...$seller->only([
                'id',
                'name',
                'company_name',
                'dealership_name',
                'email',
                'phone',
                'social_media_contact',
                'business_type',
                'country',
                'city',
                'address',
                'languages',
                'service_price',
                'handled_cars_count',
                'average_rating',
                ]),
                'avatar_url' => $seller->avatar_path
                    ? route('seller.media', ['seller' => $seller->id, 'type' => 'avatar']).'?v='.$seller->updated_at?->timestamp
                    : null,
                'banner_image_url' => $seller->banner_image_path
                    ? route('seller.media', ['seller' => $seller->id, 'type' => 'banner']).'?v='.$seller->updated_at?->timestamp
                    : null,
            ],
            'stats' => [
                'total_listings' => (clone $vehicles)->count(),
                'active_listings' => $activeVehicles->count(),
                'pending_approval' => $pendingVehicles->count(),
                'total_inquiries' => $inquiries->count(),
                'sold_listings' => $soldVehicles->count(),
                'estimated_revenue' => (float) $soldVehicles->sum('price'),
                'average_sold_price' => $soldVehicles->avg('price') ? (float) $soldVehicles->avg('price') : 0.0,
                'average_listing_price' => $vehicles->avg('price') ? (float) $vehicles->avg('price') : 0.0,
            ],
            'recent_listings' => (clone $vehicles)
                ->with(['category:id,name,slug', 'subcategory:id,name,slug', 'subSubcategory:id,name,slug', 'photos'])
                ->latest()
                ->take(5)
                ->get(),
            'recent_inquiries' => $inquiries
                ->with(['vehicle:id,title,year,make,model,price,status', 'customer:id,name,email'])
                ->latest()
                ->take(5)
                ->get(),
            'lead_trend' => $leadTrend,
            'status_breakdown' => [
                'published' => $publishedVehicles->count(),
                'pending_review' => $pendingVehicles->count(),
                'draft' => $draftVehicles->count(),
                'sold' => $soldVehicles->count(),
            ],
        ]);
    }

    public function broker(Request $request, User $user)
    {
        abort_unless($user->role === 'broker' && $request->user()?->id === $user->id, 404);

        return response()->json([
            'role' => 'broker',
            'user' => $user->only([
                'id',
                'name',
                'company_name',
                'dealership_name',
                'email',
                'phone',
                'social_media_contact',
                'id_document_path',
                'passport_document_path',
                'languages',
                'service_price',
                'handled_cars_count',
                'average_rating',
            ]),
            'stats' => [
                'total_sellers' => Seller::count(),
                'total_listings' => Vehicle::count(),
                'active_listings' => Vehicle::query()->whereIn('status', ['published', 'pending_review'])->count(),
                'categories' => VehicleCategory::count(),
            ],
            'recent_listings' => Vehicle::query()
                ->with(['seller:id,name,company_name,role', 'category:id,name,slug', 'subcategory:id,name,slug', 'subSubcategory:id,name,slug', 'photos'])
                ->latest()
                ->take(8)
                ->get(),
        ]);
    }

    public function superAdmin(Request $request)
    {
        abort_unless($request->user()?->role === 'super_admin', 403);

        return response()->json([
            'role' => 'super_admin',
            'stats' => [
                'sellers' => Seller::count(),
                'app_users' => AppUser::count(),
                'influencers' => Influencer::count(),
                'brokers' => User::query()->where('role', 'broker')->count(),
                'super_admins' => User::query()->where('role', 'super_admin')->count(),
                'vehicles' => Vehicle::count(),
                'categories' => VehicleCategory::count(),
                'subcategories' => VehicleSubcategory::count(),
                'sub_subcategories' => VehicleSubSubcategory::count(),
                'attributes' => VehicleAttribute::count(),
                'published_vehicles' => Vehicle::query()->where('status', 'published')->count(),
                'pending_vehicles' => Vehicle::query()->where('status', 'pending_review')->count(),
            ],
            'vehicles_by_category' => VehicleCategory::query()
                ->withCount('vehicles')
                ->orderBy('sort_order')
                ->get(),
            'recent_users' => $this->recentAccounts(),
            'recent_listings' => Vehicle::query()
                ->with(['seller:id,name,company_name,role', 'category:id,name,slug', 'subcategory:id,name,slug', 'subSubcategory:id,name,slug', 'photos'])
                ->latest()
                ->take(10)
                ->get(),
            'pending_approvals' => [
                'sellers' => Seller::query()->where('status', 'pending')->count(),
                'app_users' => AppUser::query()->where('status', 'pending')->count(),
                'influencers' => Influencer::query()->where('status', 'pending')->count(),
                'brokers' => User::query()->where('role', 'broker')->where('status', 'pending')->count(),
                'logistics_companies' => User::query()->where('role', 'logistics_company')->where('status', 'pending')->count(),
            ],
            'security_overview' => [
                'active_admins' => User::query()->where('role', 'super_admin')->where('status', 'active')->count(),
                'recent_logins' => User::query()->whereNotNull('last_login_at')->count(),
                'active_tokens' => \App\Models\ApiAccessToken::query()->whereNull('revoked_at')->count(),
            ],
        ]);
    }

    private function recentAccounts(int $limit = 10): array
    {
        $accounts = collect()
            ->merge(
                User::query()
                    ->whereIn('role', ['broker', 'super_admin'])
                    ->select(['id', 'name', 'company_name', 'email', 'phone', 'role', 'status', 'created_at'])
                    ->get()
                    ->map(fn (User $account) => $this->normalizeAccount($account, $account->role ?? 'user')),
            )
            ->merge(
                Seller::query()
                    ->select(['id', 'name', 'company_name', 'email', 'phone', 'role', 'status', 'created_at'])
                    ->get()
                    ->map(fn (Seller $account) => $this->normalizeAccount($account, 'seller')),
            )
            ->merge(
                AppUser::query()
                    ->select(['id', 'name', 'email', 'phone', 'status', 'created_at'])
                    ->get()
                    ->map(fn (AppUser $account) => $this->normalizeAccount($account, 'customer')),
            )
            ->merge(
                Influencer::query()
                    ->select(['id', 'name', 'email', 'phone', 'social_media_contact', 'status', 'created_at'])
                    ->get()
                    ->map(fn (Influencer $account) => $this->normalizeAccount($account, 'influencer')),
            )
            ->sortByDesc('created_at')
            ->take($limit)
            ->values();

        return $accounts->all();
    }

    private function normalizeAccount(object $account, string $role): array
    {
        return [
            'id' => $account->id,
            'name' => $account->name,
            'company_name' => property_exists($account, 'company_name') ? ($account->company_name ?? null) : null,
            'email' => $account->email,
            'phone' => property_exists($account, 'phone') ? ($account->phone ?? null) : null,
            'role' => $role,
            'status' => property_exists($account, 'status') ? ($account->status ?? null) : null,
            'created_at' => $account->created_at,
        ];
    }
}
