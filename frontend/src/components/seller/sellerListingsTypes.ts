export type SellerListingStatus = "draft" | "pending_review" | "published" | "sold" | "rejected";
export type SellerListingSort = "title" | "status" | "year" | "mileage" | "price" | "inquiries_count" | "created_at";

export type SellerListing = {
  id: number;
  title?: string;
  make?: string;
  model?: string;
  trim?: string | null;
  year?: number;
  stock_number?: string | null;
  mileage?: number | null;
  exterior_color?: string | null;
  price?: string | number;
  currency?: string;
  status?: SellerListingStatus | string;
  inquiries_count?: number;
  created_at?: string;
  primary_photo_url?: string | null;
  category?: { id?: number; name?: string; slug?: string } | null;
};

export type SellerListingsResponse = {
  data: SellerListing[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  status_counts: Record<"all" | SellerListingStatus, number>;
};

export type SellerListingAnalyticsMetrics = {
  listings: number;
  active: number;
  pending: number;
  sold: number;
  inquiries: number;
  revenue: number;
};

export type SellerListingTimeframe = "today" | "week" | "month" | "year";

export type SellerListingTrendPoint = {
  label: string;
  listings: number;
  inquiries: number;
  sold: number;
  revenue: number;
};

export type SellerListingAnalyticsResponse = {
  overall: SellerListingAnalyticsMetrics;
  timeframe: SellerListingTimeframe;
  period: { from: string; to: string };
  metrics: SellerListingAnalyticsMetrics;
  status_breakdown: Record<SellerListingStatus, number>;
  trend: SellerListingTrendPoint[];
};
