import type { SellerLead, SellerLeadsResponse, SellerLeadSort, SellerLeadStatus } from "./sellerLeadsTypes";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api";

export async function fetchSellerLeads(token: string, filters: { search?: string; status?: string; sort?: SellerLeadSort; direction?: "asc" | "desc"; page?: number }, signal?: AbortSignal): Promise<SellerLeadsResponse> {
  const params = new URLSearchParams({ page: String(filters.page ?? 1), per_page: "24" });
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.direction) params.set("direction", filters.direction);

  const response = await fetch(`${API_BASE}/auth/seller/leads?${params}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    signal,
  });
  const payload = (await response.json().catch(() => ({}))) as SellerLeadsResponse & { message?: string };
  if (!response.ok) throw new Error(payload.message || "Unable to load leads.");
  return payload;
}

export async function updateSellerLeadStatus(token: string, leadId: number, status: SellerLeadStatus): Promise<SellerLead> {
  const response = await fetch(`${API_BASE}/auth/seller/leads/${leadId}/status`, {
    method: "PATCH",
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  const payload = (await response.json().catch(() => ({}))) as { lead?: SellerLead; message?: string };
  if (!response.ok || !payload.lead) throw new Error(payload.message || "Unable to update lead status.");
  return payload.lead;
}

