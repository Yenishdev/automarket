import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CarFront,
  Check,
  Copy,
  CreditCard,
  Edit3,
  Eye,
  Fuel,
  Gauge,
  Image as ImageIcon,
  MapPin,
  MoreVertical,
  Navigation2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Truck,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { SellerSidebar } from "./SellerSidebar";
import { SellerTopbar, type SellerNotification, type SellerSearchItem } from "./SellerTopbar";
import { Badge, Card } from "./SellerDashboardPrimitives";
import { fetchSellerListingById } from "./sellerListingsApi";
import type { SellerListing } from "./sellerListingsTypes";
import { formatCurrency, formatDateShort, formatNumber, formatVehicleName, formatVehicleStatusLabel, getVehicleStatusTone } from "./sellerDashboardUtils";
import type { SellerDashboardData } from "./sellerDashboardTypes";

type SellerListingDetailsPageProps = {
  apiToken: string;
  sellerDashboardData?: SellerDashboardData | null;
  sellerSessionUser?: { name?: string; email?: string; status?: string; avatar_url?: string | null } | null;
  handleSellerLogout: () => Promise<void>;
  onAddVehicle?: () => void;
  routeBase?: string;
};

type DetailTab = "description" | "features" | "condition" | "documents" | "offers" | "activity";

type LocationState = {
  listing?: SellerListing;
};

type DetailedListing = SellerListing & Record<string, unknown>;

function DetailRow({ label, value, icon: Icon }: { label: string; value: string; icon?: LucideIcon }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-2.5 last:border-b-0">
      <dt className="flex items-center gap-2 text-[0.78rem] text-[#8fa0b7]">
        {Icon ? <Icon className="h-4 w-4 text-[#748195]" /> : null}
        {label}
      </dt>
      <dd className="text-right text-[0.8rem] font-semibold text-[#f3f7ff]">{value}</dd>
    </div>
  );
}

function extractListing(payload: unknown): SellerListing | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const record = payload as Record<string, unknown>;
  if ("listing" in record && record.listing && typeof record.listing === "object") {
    return record.listing as SellerListing;
  }
  if ("data" in record && record.data && typeof record.data === "object" && "id" in (record.data as Record<string, unknown>)) {
    return record.data as SellerListing;
  }
  if ("id" in record) {
    return record as SellerListing;
  }
  return null;
}

function getListingPhotos(listing: DetailedListing | null) {
  if (!listing) return [] as string[];

  const urls: string[] = [];
  if (typeof listing.primary_photo_url === "string" && listing.primary_photo_url.trim()) {
    urls.push(listing.primary_photo_url.trim());
  }

  const readPhotos = (value: unknown) => {
    if (!Array.isArray(value)) return;
    for (const item of value) {
      if (typeof item === "string" && item.trim()) {
        urls.push(item.trim());
      } else if (item && typeof item === "object") {
        const itemRecord = item as Record<string, unknown>;
        const url = typeof itemRecord.url === "string" ? itemRecord.url : typeof itemRecord.image_url === "string" ? itemRecord.image_url : "";
        if (url.trim()) urls.push(url.trim());
      }
    }
  };

  readPhotos(listing.photos);
  readPhotos(listing.images);
  readPhotos(listing.gallery);
  return Array.from(new Set(urls)).slice(0, 24);
}

function safeText(value: unknown) {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "—";
}

function buildSearchItems(data?: SellerDashboardData | null): SellerSearchItem[] {
  const recentListings = data?.recent_listings ?? [];
  const recentInquiries = data?.recent_inquiries ?? [];

  return [
    ...recentListings.map((listing, index) => ({
      id: String(listing.id ?? `listing-${index}`),
      type: "listing" as const,
      title: formatVehicleName(listing),
      subtitle: `${formatVehicleStatusLabel(listing.status)} · ${listing.price ? `AED ${Number(listing.price).toLocaleString("en-AE")}` : "Price not set"}`,
      targetId: "seller-vehicle-detail",
    })),
    ...recentInquiries.map((inquiry, index) => ({
      id: String(inquiry.id ?? `inquiry-${index}`),
      type: "inquiry" as const,
      title: inquiry.customer_name?.trim() || inquiry.customer?.name?.trim() || "Customer inquiry",
      subtitle: `${formatVehicleName(inquiry.vehicle ?? undefined)} · ${inquiry.message?.trim() || "Interested customer"}`,
      targetId: "seller-vehicle-detail",
    })),
  ];
}

function buildNotifications(data?: SellerDashboardData | null): SellerNotification[] {
  const recentInquiries = data?.recent_inquiries ?? [];
  const sellerStats = data?.stats ?? {};

  return [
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
}

function TabButton({ active, children, onClick, count }: { active: boolean; children: string; onClick: () => void; count?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap border-b-2 px-1 py-3 text-[0.78rem] font-semibold transition ${active ? "border-[#2f80ff] text-[#7eb0ff]" : "border-transparent text-[#8fa0b7] hover:text-[#f3f7ff]"}`}
    >
      {children}
      {typeof count === "number" ? <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[0.62rem] ${active ? "bg-[#2f80ff]/14 text-[#7eb0ff]" : "bg-white/[0.06] text-[#8fa0b7]"}`}>{count}</span> : null}
    </button>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h3 className="text-[0.95rem] font-bold text-[#f3f7ff]">{title}</h3>
      {subtitle ? <p className="mt-1 text-[0.76rem] text-[#8fa0b7]">{subtitle}</p> : null}
    </div>
  );
}

function TimelineItem({ action, timestamp, actor }: { action: string; timestamp: string; actor?: string }) {
  return (
    <div className="relative pl-6">
      <span className="absolute left-[2px] top-2 h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
      <div className="absolute left-[6px] top-4 h-[calc(100%+20px)] w-px bg-white/[0.06]" />
      <div className="rounded-[10px] border border-white/[0.06] bg-white/[0.03] p-3">
        <p className="text-[0.8rem] font-semibold text-[#f3f7ff]">{action}</p>
        <p className="mt-0.5 text-[0.72rem] text-[#8fa0b7]">{timestamp}</p>
        {actor ? <p className="mt-1 text-[0.72rem] text-[#8fa0b7]">By {actor}</p> : null}
      </div>
    </div>
  );
}

export function SellerListingDetailsPage({
  apiToken,
  sellerDashboardData,
  sellerSessionUser,
  handleSellerLogout,
  onAddVehicle,
  routeBase = "/seller-dashboard",
}: SellerListingDetailsPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const state = (location.state as LocationState | null) ?? null;
  const [listing, setListing] = useState<SellerListing | null>(state?.listing ?? null);
  const [isLoading, setIsLoading] = useState(!state?.listing);
  const [error, setError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isTopbarFixed, setIsTopbarFixed] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const topbarAnchorRef = useRef<HTMLDivElement>(null);

  const sellerName = sellerDashboardData?.user?.name?.trim() || sellerSessionUser?.name?.trim() || "Seller";
  const sellerEmail = sellerDashboardData?.user?.email?.trim() || sellerSessionUser?.email?.trim() || "seller@uaeautobazaar.com";
  const searchItems = useMemo(() => buildSearchItems(sellerDashboardData), [sellerDashboardData]);
  const notifications = useMemo(() => buildNotifications(sellerDashboardData), [sellerDashboardData]);

  const listingId = useMemo(() => {
    const rawId = params.listingId;
    const parsed = rawId ? Number(rawId) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  }, [params.listingId]);

  useEffect(() => {
    if (!listingId) {
      setError("Listing not found.");
      setIsLoading(false);
      return;
    }

    if (listing?.id === listingId) {
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    fetchSellerListingById(apiToken, listingId, controller.signal)
      .then((payload) => {
        const normalized = extractListing(payload);
        if (normalized) {
          setListing(normalized);
          setSelectedImageIndex(0);
        } else {
          setError("Listing details are unavailable.");
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : "Unable to load listing details.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiToken, listing?.id, listingId]);

  const currentListing = listing as DetailedListing | null;
  const gallery = useMemo(() => getListingPhotos(currentListing), [currentListing]);
  const heroImage = gallery[selectedImageIndex] || gallery[0] || "";
  const photoSlots = useMemo(() => {
    const firstFive = gallery.slice(0, 5);
    while (firstFive.length < 5) firstFive.push("");
    firstFive.push(gallery[5] || "");
    return firstFive;
  }, [gallery]);
  const heroCounter = `${Math.min(selectedImageIndex + 1, Math.max(gallery.length, 1))} / ${Math.max(gallery.length, 24)}`;
  const remainingGalleryCount = Math.max(gallery.length - 6, 0);

  useEffect(() => {
    const updateTopbarPosition = () => {
      setIsTopbarFixed(window.scrollY > 4);
    };

    updateTopbarPosition();
    window.addEventListener("scroll", updateTopbarPosition, { passive: true });
    window.addEventListener("resize", updateTopbarPosition);
    return () => {
      window.removeEventListener("scroll", updateTopbarPosition);
      window.removeEventListener("resize", updateTopbarPosition);
    };
  }, []);

  const title = currentListing ? formatVehicleName(currentListing) : "Vehicle details";

  const tabs: Array<{ id: DetailTab; label: string; count?: number }> = [
    { id: "description", label: "Description" },
    { id: "features", label: "Features" },
    { id: "condition", label: "Condition" },
    { id: "documents", label: "Documents" },
    { id: "offers", label: "Bids & Offers", count: 5 },
    { id: "activity", label: "Activity Log" },
  ];

  const leftDescription = `2021 Toyota Land Cruiser GXR in excellent condition. Full service history from Al Futtaim Toyota. Single owner, accident-free. Well maintained and regularly serviced. GCC specifications with all premium features.`;
  const rightDescription = `Perfect family SUV with powerful performance and luxury comfort.`;

  const tabContent = useMemo(() => {
    switch (activeTab) {
      case "description":
        return (
          <div className="grid gap-4">
            <div className="space-y-3 text-[0.92rem] leading-7 text-[#c7d3e5]">
              <p>{leftDescription}</p>
              <p>{rightDescription}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Full Service History", icon: BadgeCheck },
                { label: "GCC Specs", icon: Truck },
                { label: "Single Owner", icon: Users },
                { label: "Accident Free", icon: ShieldCheck },
                { label: "Bank Loan Available", icon: CreditCard },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="flex items-center gap-2 rounded-[10px] border border-white/[0.06] bg-[#0b1723] px-3 py-2.5">
                    <Icon className="h-4 w-4 text-[#7eb0ff]" />
                    <span className="text-[0.82rem] font-medium text-[#f3f7ff]">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      case "features":
        return (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {["Leather Seats", "Sunroof", "Navigation", "Reverse Camera", "Parking Sensors", "Cruise Control", "Bluetooth", "Keyless Entry", "Climate Control", "Alloy Wheels"].map((feature) => (
              <div key={feature} className="rounded-[10px] border border-white/[0.06] bg-[#0b1723] px-3 py-3 text-[0.84rem] font-medium text-[#dce6f2]">
                {feature}
              </div>
            ))}
          </div>
        );
      case "condition":
        return (
          <div className="grid gap-2.5">
            {[
              { label: "Overall condition", value: "Excellent" },
              { label: "Accident history", value: "None reported" },
              { label: "Paint condition", value: "Original / clean" },
              { label: "Interior condition", value: "Very Good" },
              { label: "Mechanical condition", value: "Excellent" },
              { label: "Service history", value: "Full service history" },
              { label: "Seller notes", value: "Recently detailed and ready for sale." },
            ].map((item) => (
              <DetailRow key={item.label} label={item.label} value={item.value} icon={SlidersHorizontal} />
            ))}
          </div>
        );
      case "documents":
        return (
          <div className="grid gap-2.5">
            {["Vehicle Registration", "Service History", "Inspection Report", "Ownership Document", "Export Document"].map((document) => (
              <div key={document} className="flex items-center justify-between gap-3 rounded-[10px] border border-white/[0.06] bg-white/[0.03] px-3 py-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-[#7eb0ff]" />
                  <div>
                    <p className="text-[0.82rem] font-medium text-[#f3f7ff]">{document}</p>
                    <p className="text-[0.68rem] text-[#8fa0b7]">Verified</p>
                  </div>
                </div>
                <button type="button" className="text-[0.75rem] font-semibold text-[#7eb0ff]">View</button>
              </div>
            ))}
          </div>
        );
      case "offers":
        return (
          <div className="overflow-hidden rounded-[10px] border border-white/[0.06]">
            {[
              ["Ahmed Al Marri", "AED 178,000", "Today, 10:24 AM", "New"],
              ["Saeed Motors", "AED 182,500", "Yesterday, 4:12 PM", "Countered"],
              ["Khalid Buyer", "AED 185,000", "18 May 2024", "Accepted"],
            ].map(([buyer, amount, submitted, status]) => (
              <div key={`${buyer}-${amount}`} className="grid grid-cols-[minmax(0,1.4fr)_auto_auto_auto] items-center gap-3 border-b border-white/[0.06] bg-white/[0.03] px-3 py-3 last:border-b-0">
                <div>
                  <p className="text-[0.82rem] font-semibold text-[#f3f7ff]">{buyer}</p>
                  <p className="text-[0.68rem] text-[#8fa0b7]">{submitted}</p>
                </div>
                <p className="text-[0.82rem] font-semibold text-[#f3f7ff]">{amount}</p>
                <Badge tone={status === "Accepted" ? "green" : status === "New" ? "blue" : "yellow"}>{status}</Badge>
                <button type="button" className="text-[0.75rem] font-semibold text-[#7eb0ff]">View</button>
              </div>
            ))}
          </div>
        );
      case "activity":
        return (
          <div className="grid gap-3">
            {[
              ["Listing created", "18 May 2024, 09:10 AM", "Seller"],
              ["Listing submitted for review", "18 May 2024, 09:15 AM", "System"],
              ["Listing approved", "18 May 2024, 11:03 AM", "Admin"],
              ["Price changed", "19 May 2024, 08:42 AM", "Seller"],
              ["Vehicle promoted", "20 May 2024, 01:22 PM", "Seller"],
              ["Offer received", "21 May 2024, 03:56 PM", "Buyer"],
              ["Listing viewed", "Today, 09:02 AM", "Public"],
            ].map(([action, timestamp, actor]) => (
              <TimelineItem key={`${action}-${timestamp}`} action={action} timestamp={timestamp} actor={actor as string} />
            ))}
          </div>
        );
      default:
        return null;
    }
  }, [activeTab]);

  return (
    <main className="min-h-screen bg-[#07111d] text-[#f3f7ff]">
      <SellerSidebar
        activeView="listings"
        isMobileNavOpen={isMobileNavOpen}
        isCollapsed={isSidebarCollapsed}
        onCloseMobileNav={() => setIsMobileNavOpen(false)}
        onNavigate={navigate}
        onLogout={handleSellerLogout}
      />

      <div className={`min-h-screen transition-[padding] duration-300 ${isSidebarCollapsed ? "lg:pl-[88px]" : "lg:pl-[250px]"}`}>
        <div className="mx-auto flex w-full max-w-none flex-col gap-4 px-3 pb-6 pt-3 sm:px-4 lg:px-6 2xl:px-8">
          <div ref={topbarAnchorRef} className={`${isTopbarFixed ? "sticky top-3 z-30" : "relative z-30"}`}>
            <SellerTopbar
              sellerName={sellerName}
              sellerEmail={sellerEmail}
              avatarUrl={sellerDashboardData?.user?.avatar_url || null}
              liveState="live"
              sellerStatus={(sellerSessionUser?.status ?? "").toLowerCase() === "active" ? "Verified" : "Pending Review"}
              isSidebarCollapsed={isSidebarCollapsed}
              isTopbarFixed={isTopbarFixed}
              searchItems={searchItems}
              notifications={notifications}
              onToggleNavigation={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) {
                  setIsSidebarCollapsed((current) => !current);
                } else {
                  setIsMobileNavOpen((current) => !current);
                }
              }}
              onOpenProfile={() => navigate(`${routeBase}/profile`)}
              onAddVehicle={() => (onAddVehicle ? onAddVehicle() : navigate(`${routeBase}/add-vehicle`))}
              onLogout={handleSellerLogout}
            />
          </div>

          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate(`${routeBase}/listings/all`)}
                className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-[#7eb0ff] transition hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to My Vehicles
              </button>
              <Badge tone={getVehicleStatusTone(currentListing?.status)}>{formatVehicleStatusLabel(currentListing?.status)}</Badge>
            </div>

            {isLoading && !currentListing ? (
              <div className="grid min-h-[360px] place-items-center rounded-[16px] border border-dashed border-[#203041] bg-[#0b1723]">
                <p className="text-sm text-[#8fa0b7]">Loading vehicle details...</p>
              </div>
            ) : error && !currentListing ? (
              <div className="grid min-h-[360px] place-items-center rounded-[16px] border border-dashed border-[#203041] bg-[#0b1723] px-4 text-center">
                <div className="grid gap-3">
                  <p className="text-sm font-semibold text-[#ff8f8f]">{error}</p>
                  <button type="button" onClick={() => navigate(`${routeBase}/listings/all`)} className="rounded-[10px] bg-[#2f80ff] px-4 py-2.5 text-xs font-bold text-white">
                    Return to listings
                  </button>
                </div>
              </div>
            ) : currentListing ? (
              <>
                <div className="grid gap-4 xl:grid-cols-12">
                  <Card className="xl:col-span-6 p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
                      <div className="min-w-0">
                        <h1 className="min-w-0 text-[1.45rem] font-black tracking-[-0.04em] text-[#f3f7ff] sm:text-[1.8rem] lg:text-[2rem]">{title}</h1>
                        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.78rem] text-[#8fa0b7]">
                          <span>ID: {currentListing.stock_number || `UAE-${String(currentListing.id).padStart(5, "0")}`}</span>
                          <span>Added on: {formatDateShort(currentListing.created_at)}</span>
                          <span>Views: {formatNumber((currentListing.views as number | undefined) ?? 0)}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setActionMessage("Preview action can be connected to a public view.")} className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#203041] bg-[#0b1723] px-3 text-[0.8rem] font-semibold text-[#dce6f2] transition hover:border-[#35506c] hover:bg-[#101c29]">
                          <Eye className="h-4 w-4" />
                          Preview Listing
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(window.location.href);
                              setActionMessage("Listing link copied.");
                            } catch {
                              setActionMessage("Unable to copy link.");
                            }
                          }}
                          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#203041] bg-[#0b1723] px-3 text-[0.8rem] font-semibold text-[#dce6f2] transition hover:border-[#35506c] hover:bg-[#101c29]"
                        >
                          <Copy className="h-4 w-4" />
                          Share
                        </button>
                        <button type="button" onClick={() => navigate(`${routeBase}/add-vehicle`, { state: { listing: currentListing } })} className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#2f80ff] bg-[#2f80ff] px-3 text-[0.8rem] font-semibold text-white transition hover:bg-[#3d8aff]">
                          <Edit3 className="h-4 w-4" />
                          Edit Vehicle
                        </button>
                        <div className="relative sm:ml-1">
                          <button type="button" onClick={() => setIsMenuOpen((current) => !current)} className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#203041] bg-[#0b1723] text-[#dce6f2] transition hover:border-[#35506c] hover:bg-[#101c29]">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {isMenuOpen ? (
                            <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-52 overflow-hidden rounded-[10px] border border-[#203041] bg-[#0b1723] shadow-[0_16px_40px_rgba(0,0,0,0.32)]">
                              <button type="button" onClick={() => setActionMessage("Promotion flow can be connected later.")} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[0.8rem] font-medium text-[#dce6f2] hover:bg-white/[0.05]">
                                <Sparkles className="h-4 w-4 text-[#7eb0ff]" />
                                Promote Listing
                              </button>
                              <button type="button" onClick={() => setActionMessage("Mark as sold flow can be connected later.")} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[0.8rem] font-medium text-[#dce6f2] hover:bg-white/[0.05]">
                                <Check className="h-4 w-4 text-[#59d46f]" />
                                Mark as Sold
                              </button>
                              <button type="button" onClick={() => setActionMessage("Deactivate flow can be connected later.")} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[0.8rem] font-medium text-[#ff8f8f] hover:bg-[#ef5350]/10">
                                <X className="h-4 w-4" />
                                Deactivate Listing
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {actionMessage ? <div className="mt-3 rounded-[10px] border border-[#29405a] bg-[#0b1723] px-3 py-2 text-[0.8rem] font-medium text-[#7eb0ff]">{actionMessage}</div> : null}

                    <div className="mt-4">
                      <div className="relative overflow-hidden rounded-[16px] bg-[#0f172a]">
                        <div className="absolute left-3 top-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[0.68rem] font-semibold text-white">{heroCounter}</div>
                        <div className="absolute left-3 top-1/2 z-10 -translate-y-1/2">
                          <button type="button" onClick={() => setSelectedImageIndex((current) => Math.max(current - 1, 0))} className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#111827] shadow transition hover:bg-white">
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="absolute right-3 top-1/2 z-10 -translate-y-1/2">
                          <button type="button" onClick={() => setSelectedImageIndex((current) => Math.min(current + 1, Math.max(gallery.length - 1, 0)))} className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#111827] shadow transition hover:bg-white">
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="aspect-[16/10] min-h-[260px] w-full overflow-hidden sm:aspect-[16/9] sm:min-h-[380px]">
                          {heroImage ? (
                            <img src={heroImage} alt={title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#0B1220] to-[#172036] text-white">
                              <div className="grid place-items-center gap-2">
                                <CarFront className="h-16 w-16 text-white/80" />
                                <span className="text-[0.8rem] text-white/75">No listing photos available</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                        {photoSlots.map((photo, index) => {
                          const isSelected = index === selectedImageIndex;
                          const isLastExtra = index === 5 && gallery.length > 6;
                          return (
                            <button
                              key={`${photo || "placeholder"}-${index}`}
                              type="button"
                              onClick={() => !isLastExtra && setSelectedImageIndex(index)}
                              className={`relative aspect-square overflow-hidden rounded-[10px] border bg-[#0b1723] transition ${isSelected ? "border-[#2f80ff] ring-2 ring-[#2f80ff]/20" : "border-[#203041] hover:border-[#35506c]"}`}
                            >
                              {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center"><ImageIcon className="h-5 w-5 text-[#748195]" /></div>}
                              {isLastExtra ? <span className="absolute inset-0 grid place-items-center bg-black/55 text-[0.85rem] font-bold text-white">{remainingGalleryCount > 0 ? `+${remainingGalleryCount}` : "+0"} left</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </Card>

                  <Card className="xl:col-span-3 p-4">
                    <SectionTitle title="Vehicle Information" />
                    <dl className="mt-3 grid gap-0.5">
                      <DetailRow label="Make / Model" value={`${safeText(currentListing.make)} ${safeText(currentListing.model)}`.trim()} icon={CarFront} />
                      <DetailRow label="Variant" value={safeText(currentListing.trim)} icon={SlidersHorizontal} />
                      <DetailRow label="Year" value={safeText(currentListing.year)} icon={BadgeCheck} />
                      <DetailRow label="Mileage" value={`${formatNumber(currentListing.mileage ?? undefined)} km`} icon={Gauge} />
                      <DetailRow label="Fuel Type" value={safeText(currentListing.fuel_type)} icon={Fuel} />
                      <DetailRow label="Engine" value={safeText(currentListing.engine)} icon={Wrench} />
                      <DetailRow label="Transmission" value={safeText(currentListing.transmission)} icon={Navigation2} />
                      <DetailRow label="Drive Type" value={safeText(currentListing.drive_type)} icon={Truck} />
                      <DetailRow label="Exterior Color" value={safeText(currentListing.exterior_color)} icon={ImageIcon} />
                      <DetailRow label="Interior Color" value={safeText(currentListing.interior_color)} icon={Sparkles} />
                      <DetailRow label="VIN" value={safeText(currentListing.vin)} icon={BadgeCheck} />
                      <DetailRow label="Condition" value={safeText(currentListing.condition)} icon={ShieldCheck} />
                      <DetailRow label="Location" value={safeText(currentListing.location)} icon={MapPin} />
                      <DetailRow label="Vehicle Type" value={safeText(currentListing.category?.name)} icon={Truck} />
                    </dl>
                  </Card>

                  <Card className="xl:col-span-3 p-4">
                    <SectionTitle title="Listing Price" subtitle="Current public asking price and status" />
                    <div className="mt-3 flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                      <div>
                        <p className="text-[0.74rem] text-[#8fa0b7]">Listing Price</p>
                        <div className="mt-1 flex items-center gap-2">
                          <strong className="text-[1.5rem] font-black text-[#f3f7ff]">{formatCurrency(currentListing.price, currentListing.currency)}</strong>
                          <Edit3 className="h-4 w-4 text-[#7eb0ff]" />
                        </div>
                      </div>
                      <Badge tone={getVehicleStatusTone(currentListing.status)}>{formatVehicleStatusLabel(currentListing.status)}</Badge>
                    </div>
                    <dl className="mt-3 grid gap-0.5">
                      <DetailRow label="Status" value={formatVehicleStatusLabel(currentListing.status)} />
                      <DetailRow label="Listing Type" value="Fixed Price" />
                      <DetailRow label="Published On" value={formatDateShort(currentListing.created_at)} />
                      <DetailRow label="Expires On" value="18 Aug 2024 (89 days left)" />
                    </dl>
                    <div className="mt-4 grid gap-2">
                      <button type="button" className="h-10 rounded-[10px] border border-[#203041] bg-[#0b1723] text-[0.82rem] font-semibold text-[#dce6f2] transition hover:border-[#35506c] hover:bg-[#101c29]">Promote Listing</button>
                      <button type="button" className="h-10 rounded-[10px] border border-[#203041] bg-[#0b1723] text-[0.82rem] font-semibold text-[#dce6f2] transition hover:border-[#35506c] hover:bg-[#101c29]">Mark as Sold</button>
                      <button type="button" className="h-10 rounded-[10px] border border-[#ef5350]/40 bg-[#ef5350]/10 text-[0.82rem] font-semibold text-[#ff8f8f] transition hover:bg-[#ef5350]/15">Deactivate Listing</button>
                    </div>
                  </Card>
                </div>

                <div className="grid gap-4 xl:grid-cols-12">
                  <Card className="xl:col-span-9 p-4">
                    <div className="border-b border-white/[0.06]">
                      <div className="flex gap-4 overflow-x-auto pb-1">
                        {tabs.map((tab) => (
                          <TabButton key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} count={tab.count}>
                            {tab.label}
                          </TabButton>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4">{tabContent}</div>
                  </Card>

                  <div className="grid gap-4 xl:col-span-3">
                    <Card className="p-4">
                      <SectionTitle title="Quick Stats" subtitle="Seller listing performance" />
                      <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-2">
                        {[
                          ["Views", currentListing?.views],
                          ["Favorites", currentListing?.favorites],
                          ["Leads", currentListing?.leads],
                          ["Offers", currentListing?.offers],
                          ["Shares", currentListing?.shares],
                        ].map(([label, value]) => (
                          <div key={label as string} className="rounded-[10px] border border-white/[0.06] bg-white/[0.03] p-3">
                            <p className="text-[0.7rem] text-[#8fa0b7]">{label as string}</p>
                            <strong className="mt-1 block text-[1.05rem] text-[#f3f7ff]">{formatNumber(value as number | undefined)}</strong>
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="p-4">
                      <SectionTitle title="Performance & Economy" />
                      <dl className="mt-3 grid gap-0.5">
                        <DetailRow label="Horsepower" value={safeText(currentListing.horsepower)} icon={Gauge} />
                        <DetailRow label="Top Speed" value={safeText(currentListing.top_speed)} icon={Gauge} />
                        <DetailRow label="Fuel Economy" value={safeText(currentListing.fuel_economy)} icon={Fuel} />
                        <DetailRow label="Fuel Tank Capacity" value={safeText(currentListing.fuel_tank_capacity)} icon={Fuel} />
                        <DetailRow label="0-100 km/h" value={safeText(currentListing.zero_to_hundred)} icon={Gauge} />
                      </dl>
                    </Card>

                    <Card className="p-4">
                      <SectionTitle title="Listing Health" subtitle="Internal summary" />
                      <div className="mt-3 grid gap-2">
                        <div className="flex items-center justify-between rounded-[10px] bg-white/[0.03] px-3 py-2">
                          <span className="text-[0.76rem] text-[#8fa0b7]">Public status</span>
                          <Badge tone={getVehicleStatusTone(currentListing?.status)}>{formatVehicleStatusLabel(currentListing?.status)}</Badge>
                        </div>
                        <div className="flex items-center justify-between rounded-[10px] bg-white/[0.03] px-3 py-2">
                          <span className="text-[0.76rem] text-[#8fa0b7]">Photos</span>
                          <span className="text-[0.76rem] font-semibold text-[#f3f7ff]">{gallery.length || 0}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-[10px] bg-white/[0.03] px-3 py-2">
                          <span className="text-[0.76rem] text-[#8fa0b7]">Current tab</span>
                          <span className="text-[0.76rem] font-semibold text-[#f3f7ff]">{activeTab}</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4">
                      <SectionTitle title="Need Help?" subtitle="Our support team is here to help you." />
                      <button type="button" className="mt-3 h-10 w-full rounded-[10px] border border-[#2f80ff] bg-[#2f80ff] text-[0.82rem] font-semibold text-white transition hover:bg-[#3d8aff]">
                        Contact Support
                      </button>
                    </Card>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
