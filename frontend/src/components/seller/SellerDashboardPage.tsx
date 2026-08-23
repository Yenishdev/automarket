import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { SellerDashboardPageProps } from "./sellerDashboardTypes";
import { SellerSidebar } from "./SellerSidebar";
import { SellerTopbar } from "./SellerTopbar";
import type { SellerNotification, SellerSearchItem } from "./SellerTopbar";
import { SellerBanner } from "./SellerBanner";
import { formatDateShort, formatVehicleName, formatVehicleStatusLabel } from "./sellerDashboardUtils";

const SellerOverviewSection = lazy(() => import("./SellerOverviewSection").then((module) => ({ default: module.SellerOverviewSection })));
const SellerAddVehicleView = lazy(() => import("./SellerWorkspaceViews").then((module) => ({ default: module.SellerAddVehicleView })));
const SellerProfileView = lazy(() => import("./SellerProfileView").then((module) => ({ default: module.SellerProfileView })));
const SellerListingsView = lazy(() => import("./SellerListingsView").then((module) => ({ default: module.SellerListingsView })));
const SellerListingsAnalyticsView = lazy(() => import("./SellerListingsAnalyticsView").then((module) => ({ default: module.SellerListingsAnalyticsView })));
const SellerLeadsView = lazy(() => import("./SellerLeadsView").then((module) => ({ default: module.SellerLeadsView })));

export type { SellerDashboardData, SellerDashboardPageProps } from "./sellerDashboardTypes";

export function SellerDashboardPage({
  apiToken,
  sellerSessionUser,
  sellerDashboardData,
  isLoadingDashboard,
  isUpdatingProfile,
  isUpdatingProfileMedia,
  handleSellerProfileUpdate,
  handleSellerProfileMediaUpdate,
  handleSellerLogout,
  view = "overview",
  portalLabel = "Seller",
  routeBase = "/seller-dashboard",
}: SellerDashboardPageProps) {
  const navigate = useNavigate();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isTopbarFixed, setIsTopbarFixed] = useState(false);
  const topbarAnchorRef = useRef<HTMLDivElement>(null);

  const sellerName = sellerDashboardData?.user?.name?.trim() || sellerSessionUser?.name?.trim() || portalLabel;
  const sellerEmail =
    sellerDashboardData?.user?.email?.trim() || sellerSessionUser?.email?.trim() || "seller@uaeautobazaar.com";
  const showroomName =
    sellerDashboardData?.user?.dealership_name?.trim() ||
    sellerDashboardData?.user?.company_name?.trim() ||
    sellerName;
  const sellerStatus = (sellerSessionUser?.status ?? "").toLowerCase() === "active" ? "Verified" : "Pending Review";
  const sellerStats = sellerDashboardData?.stats ?? {};
  const recentListings = sellerDashboardData?.recent_listings ?? [];
  const recentInquiries = sellerDashboardData?.recent_inquiries ?? [];

  const searchItems: SellerSearchItem[] = [
    ...recentListings.map((listing, index) => ({
      id: String(listing.id ?? `listing-${index}`),
      type: "listing" as const,
      title: formatVehicleName(listing),
      subtitle: `${formatVehicleStatusLabel(listing.status)} · ${listing.price ? `AED ${Number(listing.price).toLocaleString("en-AE")}` : "Price not set"}`,
      targetId: "seller-listings-overview",
    })),
    ...recentInquiries.map((inquiry, index) => ({
      id: String(inquiry.id ?? `inquiry-${index}`),
      type: "inquiry" as const,
      title: inquiry.customer_name?.trim() || inquiry.customer?.name?.trim() || "Customer inquiry",
      subtitle: `${formatVehicleName(inquiry.vehicle ?? undefined)} · ${inquiry.message?.trim() || "Interested customer"}`,
      targetId: "seller-recent-inquiries",
    })),
  ];
  const notifications: SellerNotification[] = [
    ...(Number(sellerStats.pending_approval ?? 0) > 0
      ? [
          {
            id: "pending-approvals",
            type: "approval" as const,
            title: `${sellerStats.pending_approval} listing${Number(sellerStats.pending_approval) === 1 ? "" : "s"} pending approval`,
            detail: "Waiting for platform review.",
          },
        ]
      : []),
    ...recentInquiries.slice(0, 4).map((inquiry, index) => ({
      id: String(inquiry.id ?? `notification-inquiry-${index}`),
      type: "inquiry" as const,
      title: `New inquiry for ${formatVehicleName(inquiry.vehicle ?? undefined)}`,
      detail: `${inquiry.customer_name?.trim() || inquiry.customer?.name?.trim() || "A customer"} · ${formatDateShort(inquiry.created_at)}`,
    })),
  ];

  useEffect(() => {
    const updateTopbarPosition = () => {
      const anchor = topbarAnchorRef.current;

      if (anchor) {
        setIsTopbarFixed(anchor.getBoundingClientRect().top <= 0);
      }
    };

    updateTopbarPosition();
    window.addEventListener("scroll", updateTopbarPosition, { passive: true });
    window.addEventListener("resize", updateTopbarPosition);

    return () => {
      window.removeEventListener("scroll", updateTopbarPosition);
      window.removeEventListener("resize", updateTopbarPosition);
    };
  }, []);

  const loadingFallback = (
    <section className="grid w-full min-w-0 gap-3">
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_350px_320px]">
        <div className="h-[180px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
        <div className="h-[180px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
        <div className="h-[180px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.5fr)_350px]">
        <div className="h-[360px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
        <div className="grid gap-3">
          <div className="h-[172px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
          <div className="h-[172px] rounded-[8px] border border-[#203041] bg-[#101c29] animate-pulse" />
        </div>
      </div>
    </section>
  );

  return (
    <main className="seller-dashboard-v2 min-h-screen w-full min-w-0 overflow-x-clip bg-[#07111d] text-[#f3f7ff]">
      <SellerSidebar
        activeView={view}
        isMobileNavOpen={isMobileNavOpen}
        isCollapsed={isSidebarCollapsed}
        onCloseMobileNav={() => setIsMobileNavOpen(false)}
        onNavigate={navigate}
        onLogout={handleSellerLogout}
        portalLabel={portalLabel}
        basePath={routeBase}
      />

      <div
        className={`seller-main-v2 min-h-screen w-full min-w-0 bg-[#07111d] p-2.5 transition-[padding] duration-300 sm:p-3 ${
          isSidebarCollapsed ? "lg:pl-[88px]" : "lg:pl-[250px]"
        }`}
      >
        <div className="mx-auto flex max-w-[1800px] flex-col gap-3">
          <SellerBanner bannerUrl={sellerDashboardData?.user?.banner_image_url} showroomName={showroomName} />

          <div ref={topbarAnchorRef} className="h-[104px] w-full shrink-0 lg:h-[56px]">
            <div
              className={
                isTopbarFixed
                  ? `fixed left-2.5 right-2.5 top-0 z-20 bg-[#07111d]/95 py-1 shadow-[0_16px_34px_rgba(0,0,0,0.24)] backdrop-blur-xl transition-[left] duration-300 sm:left-3 sm:right-3 ${
                      isSidebarCollapsed ? "lg:left-[88px]" : "lg:left-[250px]"
                    }`
                  : "relative z-20 w-full"
              }
            >
            <SellerTopbar
              sellerName={sellerName}
              sellerEmail={sellerEmail}
              avatarUrl={sellerDashboardData?.user?.avatar_url}
              liveState={isLoadingDashboard ? "syncing" : sellerDashboardData ? "live" : "idle"}
              sellerStatus={sellerStatus}
              isSidebarCollapsed={isSidebarCollapsed}
              isTopbarFixed={isTopbarFixed}
              searchItems={searchItems}
              notifications={notifications}
              onLogout={handleSellerLogout}
              onOpenProfile={() => navigate(`${routeBase}/profile`)}
              onAddVehicle={() => navigate(`${routeBase}/add-vehicle`)}
              onToggleNavigation={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) {
                  setIsSidebarCollapsed((current) => !current);
                  return;
                }

                setIsMobileNavOpen((current) => !current);
              }}
            />
            </div>
          </div>

          <Suspense fallback={loadingFallback}>
            {view === "add-vehicle" ? (
              <SellerAddVehicleView onBack={() => navigate(routeBase)} />
            ) : view === "listing-analytics" ? (
              <SellerListingsAnalyticsView apiToken={apiToken} onAddVehicle={() => navigate(`${routeBase}/add-vehicle`)} />
            ) : view === "listings" ? (
              <SellerListingsView apiToken={apiToken} onAddVehicle={() => navigate(`${routeBase}/add-vehicle`)} detailBasePath={routeBase} />
            ) : view === "pending-listings" ? (
              <SellerListingsView apiToken={apiToken} mode="pending" onAddVehicle={() => navigate(`${routeBase}/add-vehicle`)} detailBasePath={routeBase} />
            ) : view === "leads" ? (
              <SellerLeadsView apiToken={apiToken} />
            ) : view === "profile" ? (
              <SellerProfileView
                user={sellerDashboardData?.user}
                status={sellerStatus}
                isSaving={isUpdatingProfile}
                isSavingMedia={isUpdatingProfileMedia}
                onSave={handleSellerProfileUpdate}
                onSaveMedia={handleSellerProfileMediaUpdate}
                onBack={() => navigate(routeBase)}
              />
            ) : (
              <SellerOverviewSection sellerStats={sellerStats} recentListings={recentListings} recentInquiries={recentInquiries} leadTrend={sellerDashboardData?.lead_trend} />
            )}
          </Suspense>
        </div>
      </div>
    </main>
  );
}
