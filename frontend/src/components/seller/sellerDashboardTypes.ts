import type { ComponentType } from "react";

export type SellerDashboardData = {
  user?: {
    id?: number;
    name?: string;
    email?: string;
    company_name?: string;
    dealership_name?: string;
    phone?: string;
    social_media_contact?: string;
    business_type?: string;
    country?: string;
    city?: string;
    address?: string;
    status?: string;
    avatar_url?: string | null;
    banner_image_url?: string | null;
  };
  stats?: {
    total_listings?: number;
    active_listings?: number;
    pending_approval?: number;
    total_inquiries?: number;
    sold_listings?: number;
    estimated_revenue?: number;
    average_sold_price?: number;
    average_listing_price?: number;
  };
  recent_listings?: Array<{
    id?: number;
    title?: string;
    make?: string;
    model?: string;
    year?: number;
    price?: string | number;
    status?: string;
    created_at?: string;
    primary_photo_url?: string | null;
  }>;
  recent_inquiries?: Array<{
    id?: number;
    customer_name?: string | null;
    customer_email?: string | null;
    message?: string | null;
    created_at?: string;
    customer?: {
      id?: number;
      name?: string;
      email?: string;
    } | null;
    vehicle?: {
      id?: number;
      title?: string;
      year?: number;
      make?: string;
      model?: string;
      price?: string | number;
      status?: string;
    } | null;
  }>;
  lead_trend?: Array<{
    label: string;
    date: string;
    leads: number;
    new: number;
    converted: number;
  }>;
  status_breakdown?: {
    published?: number;
    pending_review?: number;
    draft?: number;
    sold?: number;
  };
};

export type SellerDashboardPageProps = {
  apiToken: string;
  sellerSessionUser: {
    name?: string;
    email?: string;
    status?: string;
  } | null;
  sellerDashboardData: SellerDashboardData | null;
  isLoadingDashboard: boolean;
  isUpdatingProfile: boolean;
  isUpdatingProfileMedia: boolean;
  handleSellerProfileUpdate: (formData: FormData) => Promise<void>;
  handleSellerProfileMediaUpdate: (formData: FormData) => Promise<void>;
  handleSellerLogout: () => Promise<void>;
  view?: "overview" | "listing-analytics" | "listings" | "pending-listings" | "add-vehicle" | "leads" | "profile";
  portalLabel?: string;
  routeBase?: string;
};

export type BadgeTone = "blue" | "green" | "yellow" | "orange" | "purple" | "cyan" | "red" | "slate";

export type DashboardStatCard = {
  label: string;
  value: string;
  trend: string;
  icon: ComponentType<{ className?: string }>;
  tone: BadgeTone;
};
