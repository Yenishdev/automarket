import type { SellerListingAnalyticsResponse, SellerListingsResponse, SellerListingSort, SellerListingTimeframe } from "./sellerListingsTypes";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api";

export type SellerListingSoldSource = "platform" | "outside";

export async function fetchSellerListings(
  token: string,
  filters: { search?: string; status?: string; page?: number; sort?: SellerListingSort; direction?: "asc" | "desc" },
  signal?: AbortSignal,
): Promise<SellerListingsResponse> {
  const params = new URLSearchParams({
    per_page: "24",
    page: String(filters.page ?? 1),
  });

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.direction) params.set("direction", filters.direction);

  const response = await fetch(`${API_BASE}/auth/seller/listings?${params}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    signal,
  });
  const payload = (await response.json().catch(() => ({}))) as SellerListingsResponse & { message?: string };

  if (!response.ok) {
    throw new Error(payload.message || "Unable to load your listings.");
  }

  return payload;
}

export async function fetchSellerListingAnalytics(
  token: string,
  timeframe: SellerListingTimeframe,
  signal?: AbortSignal,
): Promise<SellerListingAnalyticsResponse> {
  const response = await fetch(`${API_BASE}/auth/seller/listings/analytics?timeframe=${timeframe}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    signal,
  });
  const payload = (await response.json().catch(() => ({}))) as SellerListingAnalyticsResponse & { message?: string };

  if (!response.ok) {
    throw new Error(payload.message || "Unable to load listing analytics.");
  }

  return payload;
}

export async function fetchSellerListingById(
  token: string,
  listingId: number,
  signal?: AbortSignal,
): Promise<Record<string, unknown>> {
  const response = await fetch(`${API_BASE}/auth/seller/listings/${listingId}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    signal,
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown> & { message?: string };

  if (!response.ok) {
    throw new Error(payload.message || "Unable to load listing details.");
  }

  return payload;
}

export async function deleteSellerListing(
  token: string,
  listingId: number,
  body?: { sold_by?: SellerListingSoldSource; reason?: "sold" | "deleted" },
): Promise<{ message?: string }> {
  const response = await fetch(`${API_BASE}/auth/seller/listings/${listingId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json().catch(() => ({}))) as { message?: string };

  if (!response.ok) {
    throw new Error(payload.message || "Unable to remove this listing.");
  }

  return payload;
}
