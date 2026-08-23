import { ListingHealthCard, LeadPerformanceCard, ListingsTable, RecentInquiriesCard, RecentSoldListingsCard, SalesSummaryCard, SellerStatsGrid } from "./SellerDashboardPanels";
import type { SellerDashboardData } from "./sellerDashboardTypes";

type SellerOverviewSectionProps = {
  sellerStats: SellerDashboardData["stats"];
  recentListings: NonNullable<SellerDashboardData["recent_listings"]>;
  recentInquiries: NonNullable<SellerDashboardData["recent_inquiries"]>;
  leadTrend: SellerDashboardData["lead_trend"];
};

export function SellerOverviewSection({ sellerStats, recentListings, recentInquiries, leadTrend }: SellerOverviewSectionProps) {
  return (
    <section className="seller-content-v2 grid w-full min-w-0 gap-3">
      <SellerStatsGrid stats={sellerStats} />

      <section className="seller-upper-grid grid w-full min-w-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.5fr)_350px_320px]">
        <LeadPerformanceCard data={leadTrend} />
        <SalesSummaryCard stats={sellerStats} />
        <div id="seller-recent-inquiries" className="min-w-0 scroll-mt-[120px]">
          <RecentInquiriesCard items={recentInquiries} />
        </div>
      </section>

      <section className="seller-lower-grid grid w-full min-w-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.5fr)_350px]">
        <div id="seller-listings-overview" className="min-w-0 scroll-mt-[120px]">
          <ListingsTable listings={recentListings} />
        </div>
        <div className="seller-side-column grid gap-3">
          <ListingHealthCard stats={sellerStats} />
          <RecentSoldListingsCard listings={recentListings} />
        </div>
      </section>
    </section>
  );
}
