export type SellerLeadStatus = "new" | "contacted" | "qualified" | "converted" | "closed" | "lost";
export type SellerLeadSort = "customer_name" | "status" | "source" | "created_at";

export type SellerLead = {
  id: number;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  customer_country?: string | null;
  message?: string | null;
  source?: string | null;
  status: SellerLeadStatus;
  created_at?: string;
  customer?: { id?: number; name?: string; email?: string; phone?: string | null } | null;
  vehicle?: {
    id?: number;
    title?: string;
    make?: string;
    model?: string;
    year?: number;
    stock_number?: string | null;
    price?: string | number;
    currency?: string;
    status?: string;
    inquiries_count?: number;
  } | null;
};

export type SellerLeadsResponse = {
  data: SellerLead[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  status_counts: Record<"all" | SellerLeadStatus, number>;
  vehicle_summary: Array<{ vehicle_id: number; leads_count: number; vehicle?: SellerLead["vehicle"] }>;
  country_summary: Array<{ country: string; leads_count: number }>;
};
