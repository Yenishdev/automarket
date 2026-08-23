import { useDeferredValue, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gauge,
  Plus,
  Rocket,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import { useNavigate } from "react-router-dom";
import { Badge, Card } from "./SellerDashboardPrimitives";
import { deleteSellerListing, fetchSellerListings, type SellerListingSoldSource } from "./sellerListingsApi";
import type { SellerListing, SellerListingsResponse, SellerListingSort, SellerListingStatus } from "./sellerListingsTypes";
import {
  formatCurrency,
  formatDateShort,
  formatNumber,
  formatVehicleName,
  formatVehicleStatusLabel,
  getVehicleStatusTone,
} from "./sellerDashboardUtils";

type SellerListingsViewProps = {
  apiToken: string;
  onAddVehicle: () => void;
  mode?: "all" | "pending";
  detailBasePath?: string;
};

const filters: Array<{ value: "all" | SellerListingStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "published", label: "Active" },
  { value: "pending_review", label: "Pending" },
  { value: "draft", label: "Drafts" },
  { value: "sold", label: "Sold" },
  { value: "rejected", label: "Rejected" },
];

const emptyResponse: SellerListingsResponse = {
  data: [],
  meta: { current_page: 1, last_page: 1, per_page: 24, total: 0 },
  status_counts: { all: 0, draft: 0, pending_review: 0, published: 0, sold: 0, rejected: 0 },
};

function ListingImage({ listing }: { listing: SellerListing }) {
  if (listing.primary_photo_url) {
    return <img src={listing.primary_photo_url} alt="" className="h-full w-full object-cover" />;
  }

  return <CarFront className="h-6 w-6 text-[#5f7187]" />;
}

function getListingSubtitle(listing: SellerListing) {
  return [listing.exterior_color, listing.stock_number ? `#${listing.stock_number}` : null].filter(Boolean).join(" | ") || listing.category?.name || "Vehicle";
}

function SortableHeading({
  label,
  column,
  sort,
  direction,
  onSort,
}: {
  label: string;
  column: SellerListingSort;
  sort: SellerListingSort;
  direction: "asc" | "desc";
  onSort: (column: SellerListingSort) => void;
}) {
  const Icon = sort !== column ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(column)}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap font-bold transition hover:text-white ${
        sort === column ? "text-[#66a3ff]" : "text-[#748195]"
      }`}
    >
      {label}
      <Icon className="h-3 w-3" />
    </button>
  );
}

function ActionButton({
  label,
  icon: Icon,
  onClick,
  active = false,
}: {
  label: string;
  icon: ComponentType<{ className?: string }>;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
        active
          ? "border-[#2f80ff]/45 bg-[#2f80ff]/14 text-[#7eb0ff]"
          : "border-[#203041] bg-[#0b1723] text-[#9aa8ba] hover:border-[#35506c] hover:bg-[#101c29] hover:text-white"
      }`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function ListingActions({
  listing,
  activeMenuId,
  onToggleMenu,
  onView,
  onSold,
  onDelete,
}: {
  listing: SellerListing;
  activeMenuId: number | null;
  onToggleMenu: (listingId: number) => void;
  onView: (listing: SellerListing) => void;
  onSold: (listing: SellerListing) => void;
  onDelete: (listing: SellerListing) => void;
}) {
  const isMenuOpen = activeMenuId === listing.id;

  return (
    <div className="relative inline-flex items-center justify-end gap-1.5" onClick={(event) => event.stopPropagation()}>
      <ActionButton label="View listing" icon={Eye} onClick={() => onView(listing)} />
      <ActionButton label="Mark as sold" icon={Rocket} onClick={() => onSold(listing)} />
      <div className="relative">
        <ActionButton label="More actions" icon={Trash2} onClick={() => onToggleMenu(listing.id)} active={isMenuOpen} />
        {isMenuOpen ? (
          <div className="absolute right-0 top-[calc(100%+8px)] z-30 min-w-[176px] overflow-hidden rounded-xl border border-[#203041] bg-[#0b1723] shadow-[0_18px_40px_rgba(0,0,0,0.32)]">
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[0.78rem] font-semibold text-[#dce6f2] transition hover:bg-white/[0.05] hover:text-white"
              onClick={() => onSold(listing)}
            >
              <Rocket className="h-3.5 w-3.5 text-[#7eb0ff]" />
              Sold
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-[0.78rem] font-semibold text-[#ff9a9a] transition hover:bg-white/[0.05] hover:text-white"
              onClick={() => onDelete(listing)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ListingCard({
  listing,
  activeMenuId,
  onToggleMenu,
  onView,
  onSold,
  onDelete,
}: {
  listing: SellerListing;
  activeMenuId: number | null;
  onToggleMenu: (listingId: number) => void;
  onView: (listing: SellerListing) => void;
  onSold: (listing: SellerListing) => void;
  onDelete: (listing: SellerListing) => void;
}) {
  return (
    <article className="min-w-0 rounded-xl border border-[#203041] bg-[#101c29] p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <div className="grid h-[72px] w-[94px] shrink-0 place-items-center overflow-hidden rounded-lg border border-white/[0.06] bg-[#0a1622]">
          <ListingImage listing={listing} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[0.88rem] font-bold text-[#f1f5f9]">{formatVehicleName(listing)}</h3>
              <p className="mt-1 truncate text-[0.68rem] text-[#748195]">{listing.stock_number ? `Stock ${listing.stock_number}` : "No stock number"}</p>
            </div>
            <ListingActions
              listing={listing}
              activeMenuId={activeMenuId}
              onToggleMenu={onToggleMenu}
              onView={onView}
              onSold={onSold}
              onDelete={onDelete}
            />
          </div>
          <div className="mt-2">
            <Badge tone={getVehicleStatusTone(listing.status)}>{formatVehicleStatusLabel(listing.status)}</Badge>
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 divide-x divide-white/[0.07] border-t border-white/[0.07] pt-3 text-center">
        <div>
          <span className="block text-[0.62rem] text-[#748195]">Price</span>
          <strong className="mt-0.5 block truncate text-[0.72rem] text-[#f1f5f9]">{formatCurrency(listing.price, listing.currency)}</strong>
        </div>
        <div>
          <span className="block text-[0.62rem] text-[#748195]">Mileage</span>
          <strong className="mt-0.5 block text-[0.72rem] text-[#f1f5f9]">{formatNumber(listing.mileage ?? undefined)} km</strong>
        </div>
        <div>
          <span className="block text-[0.62rem] text-[#748195]">Inquiries</span>
          <strong className="mt-0.5 block text-[0.72rem] text-[#f1f5f9]">{formatNumber(listing.inquiries_count)}</strong>
        </div>
      </div>
    </article>
  );
}

export function ListingPreviewModal({ listing, onClose }: { listing: SellerListing | null; onClose: () => void }) {
  if (!listing) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid min-h-[100dvh] w-[100vw] place-items-center bg-[rgba(3,8,16,0.74)] p-3 backdrop-blur-[10px]" onClick={onClose}>
      <section
        className="w-full max-w-[1040px] overflow-hidden rounded-[18px] border border-[rgba(94,215,200,0.16)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex h-full flex-col xl:grid xl:grid-cols-[1.05fr_0.95fr] xl:gap-4 xl:p-5">
          <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] p-3 xl:col-span-2 xl:border-b-0 xl:p-0">
            <div className="min-w-0">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-[#5ed7c8]">Listing preview</p>
              <h2 className="mt-1 truncate text-[1rem] font-black tracking-[-0.04em] text-white">{formatVehicleName(listing)}</h2>
              <p className="mt-1 text-[0.72rem] text-[#9fb0ce]">{getListingSubtitle(listing)}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10 xl:absolute xl:right-6 xl:top-6"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-3 p-3 xl:grid xl:h-full xl:grid-rows-[minmax(0,1fr)_auto] xl:p-0">
            <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#08111b] xl:min-h-0">
              <div className="grid min-h-[180px] place-items-center bg-[#09131f] xl:h-full xl:min-h-0">
                {listing.primary_photo_url ? (
                  <img src={listing.primary_photo_url} alt={formatVehicleName(listing)} className="h-full w-full object-cover" />
                ) : (
                  <CarFront className="h-10 w-10 text-[#5f7187]" />
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 p-3 xl:grid xl:h-full xl:grid-rows-[auto_auto_1fr] xl:p-0">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] border border-white/[0.07] bg-white/[0.03] p-2.5">
                <span className="block text-[0.62rem] uppercase tracking-[0.18em] text-[#748195]">Price</span>
                <strong className="mt-1 block text-[0.82rem] text-white">{formatCurrency(listing.price, listing.currency)}</strong>
              </div>
              <div className="rounded-[12px] border border-white/[0.07] bg-white/[0.03] p-2.5">
                <span className="block text-[0.62rem] uppercase tracking-[0.18em] text-[#748195]">Status</span>
                <strong className="mt-1 block text-[0.82rem] text-white">{formatVehicleStatusLabel(listing.status)}</strong>
              </div>
              <div className="rounded-[12px] border border-white/[0.07] bg-white/[0.03] p-2.5">
                <span className="block text-[0.62rem] uppercase tracking-[0.18em] text-[#748195]">Mileage</span>
                <strong className="mt-1 block text-[0.82rem] text-white">{formatNumber(listing.mileage ?? undefined)} km</strong>
              </div>
              <div className="rounded-[12px] border border-white/[0.07] bg-white/[0.03] p-2.5">
                <span className="block text-[0.62rem] uppercase tracking-[0.18em] text-[#748195]">Inquiries</span>
                <strong className="mt-1 block text-[0.82rem] text-white">{formatNumber(listing.inquiries_count)}</strong>
              </div>
            </div>

            <div className="rounded-[14px] border border-white/[0.07] bg-[#0b1723] p-2.5">
              <p className="text-[0.75rem] font-semibold text-white">Listing details</p>
              <dl className="mt-2 grid gap-1.5 text-[0.72rem] text-[#c7d3e5] xl:grid-cols-2">
                <div className="flex items-center justify-between gap-3 xl:flex-col xl:items-start">
                  <dt className="text-[#748195]">Stock number</dt>
                  <dd>{listing.stock_number ? `#${listing.stock_number}` : "Not set"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 xl:flex-col xl:items-start">
                  <dt className="text-[#748195]">Added</dt>
                  <dd>{formatDateShort(listing.created_at)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 xl:flex-col xl:items-start">
                  <dt className="text-[#748195]">Vehicle type</dt>
                  <dd>{listing.category?.name || "Vehicle"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoldListingModal({
  listing,
  isSaving,
  onClose,
  onConfirm,
}: {
  listing: SellerListing | null;
  isSaving: boolean;
  onClose: () => void;
  onConfirm: (soldBy: SellerListingSoldSource) => void;
}) {
  const [soldBy, setSoldBy] = useState<SellerListingSoldSource>("platform");

  useEffect(() => {
    setSoldBy("platform");
  }, [listing?.id]);

  if (!listing) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid min-h-[100dvh] w-[100vw] place-items-center bg-[rgba(3,8,16,0.74)] p-3 backdrop-blur-[10px]" onClick={onClose}>
      <section
        className="w-full max-w-[560px] rounded-[18px] border border-[rgba(94,215,200,0.16)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-[#5ed7c8]">Mark as sold</p>
            <h2 className="mt-1 truncate text-[1rem] font-black tracking-[-0.04em] text-white">{formatVehicleName(listing)}</h2>
            <p className="mt-1 text-[0.72rem] text-[#9fb0ce]">Choose how this sale happened.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sold dialog"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => setSoldBy("platform")}
            className={`flex items-center justify-between rounded-[12px] border px-3 py-2.5 text-left transition ${
              soldBy === "platform"
                ? "border-[#2f80ff]/50 bg-[#2f80ff]/15 text-white"
                : "border-white/[0.08] bg-white/[0.03] text-[#dce6f2] hover:bg-white/[0.05]"
            }`}
          >
            <span>
              <strong className="block text-[0.8rem]">Sold by this platform</strong>
              <small className="block text-[0.68rem] text-[#9fb0ce]">Record the sale as a platform conversion.</small>
            </span>
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7eb0ff]">Platform</span>
          </button>

          <button
            type="button"
            onClick={() => setSoldBy("outside")}
            className={`flex items-center justify-between rounded-[12px] border px-3 py-2.5 text-left transition ${
              soldBy === "outside"
                ? "border-[#f5b942]/45 bg-[#f5b942]/14 text-white"
                : "border-white/[0.08] bg-white/[0.03] text-[#dce6f2] hover:bg-white/[0.05]"
            }`}
          >
            <span>
              <strong className="block text-[0.8rem]">Sold outside the platform</strong>
              <small className="block text-[0.68rem] text-[#9fb0ce]">Use this for direct deals or offline sales.</small>
            </span>
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#ffd16c]">External</span>
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 flex-1 rounded-[10px] border border-white/10 bg-white/5 px-3 text-[0.78rem] font-semibold text-slate-100 transition hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(soldBy)}
            disabled={isSaving}
            className="h-9 flex-1 rounded-[10px] bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] px-3 text-[0.78rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Confirm sold"}
          </button>
        </div>
      </section>
    </div>
  );
}

function DeleteListingModal({
  listing,
  isDeleting,
  onClose,
  onConfirm,
}: {
  listing: SellerListing | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!listing) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid min-h-[100dvh] w-[100vw] place-items-center bg-[rgba(3,8,16,0.74)] p-3 backdrop-blur-[10px]" onClick={onClose}>
      <section
        className="w-full max-w-[480px] rounded-[18px] border border-[rgba(255,138,136,0.18)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-[#ff8a88]">Delete listing</p>
            <h2 className="mt-1 truncate text-[1rem] font-black tracking-[-0.04em] text-white">{formatVehicleName(listing)}</h2>
            <p className="mt-1 text-[0.72rem] text-[#9fb0ce]">Are you sure you want to delete this car listing?</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delete dialog"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 flex-1 rounded-[10px] border border-white/10 bg-white/5 px-3 text-[0.78rem] font-semibold text-slate-100 transition hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="h-9 flex-1 rounded-[10px] bg-gradient-to-b from-[#ff8a88] to-[#ff6b6b] px-3 text-[0.78rem] font-bold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete listing"}
          </button>
        </div>
      </section>
    </div>
  );
}

export function SellerListingsView({ apiToken, onAddVehicle, mode = "all", detailBasePath = "/seller-dashboard" }: SellerListingsViewProps) {
  const navigate = useNavigate();
  const isPendingView = mode === "pending";
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState<"all" | SellerListingStatus>(isPendingView ? "pending_review" : "all");
  const [sort, setSort] = useState<SellerListingSort>("created_at");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [response, setResponse] = useState<SellerListingsResponse>(emptyResponse);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const [soldListing, setSoldListing] = useState<SellerListing | null>(null);
  const [deleteListing, setDeleteListing] = useState<SellerListing | null>(null);
  const [isActionSaving, setIsActionSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearchQuery(deferredSearch), 250);
    return () => window.clearTimeout(timeout);
  }, [deferredSearch]);

  useEffect(() => setPage(1), [searchQuery, status]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    fetchSellerListings(apiToken, { search: searchQuery, status, page, sort, direction }, controller.signal)
      .then(setResponse)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : "Unable to load your listings.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiToken, direction, page, refreshKey, searchQuery, sort, status]);

  useEffect(() => {
    const refresh = () => setRefreshKey((current) => current + 1);
    window.addEventListener("focus", refresh);
    window.addEventListener("seller-dashboard:refresh", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("seller-dashboard:refresh", refresh);
    };
  }, []);

  useEffect(() => {
    if (activeMenuId === null) {
      return;
    }

    const closeMenu = () => setActiveMenuId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, [activeMenuId]);

  const closeActionPanels = () => {
    setActiveMenuId(null);
    setSoldListing(null);
    setDeleteListing(null);
  };

  const handleOpenMenu = (listingId: number) => {
    setSoldListing(null);
    setDeleteListing(null);
    setActiveMenuId((current) => (current === listingId ? null : listingId));
  };

  const handleViewListing = (listing: SellerListing) => {
    closeActionPanels();
    navigate(`${detailBasePath === "/seller-dashboard" ? "/seller/vehicles" : `${detailBasePath}/listings`}/${listing.id}`, { state: { listing } });
  };

  const handleSoldListing = (listing: SellerListing) => {
    closeActionPanels();
    setSoldListing(listing);
  };

  const handleDeletePrompt = (listing: SellerListing) => {
    closeActionPanels();
    setDeleteListing(listing);
  };

  const handleConfirmSold = async (soldBy: SellerListingSoldSource) => {
    if (!soldListing) {
      return;
    }

    setIsActionSaving(true);
    setActionMessage("");

    try {
      const responseMessage = await deleteSellerListing(apiToken, soldListing.id, {
        sold_by: soldBy,
        reason: "sold",
      });
      setActionMessage(responseMessage.message || `${formatVehicleName(soldListing)} removed after being marked as sold.`);
      closeActionPanels();
      setRefreshKey((current) => current + 1);
    } catch (actionError) {
      setActionMessage(actionError instanceof Error ? actionError.message : "Unable to remove the listing.");
    } finally {
      setIsActionSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteListing) {
      return;
    }

    setIsActionSaving(true);
    setActionMessage("");

    try {
      const responseMessage = await deleteSellerListing(apiToken, deleteListing.id, { reason: "deleted" });
      setActionMessage(responseMessage.message || `${formatVehicleName(deleteListing)} deleted.`);
      closeActionPanels();
      setRefreshKey((current) => current + 1);
    } catch (actionError) {
      setActionMessage(actionError instanceof Error ? actionError.message : "Unable to delete this listing.");
    } finally {
      setIsActionSaving(false);
    }
  };

  const handleSort = (column: SellerListingSort) => {
    if (sort === column) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSort(column);
      setDirection(column === "title" ? "asc" : "desc");
    }
    setPage(1);
  };

  return (
    <section className="grid min-w-0 gap-3">
      <Card className="min-w-0 p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#2f80ff]">{isPendingView ? "Platform review" : "Inventory"}</p>
            <h1 className="mt-1 text-lg font-extrabold text-[#f1f5f9]">{isPendingView ? "Pending products" : "All listings"}</h1>
            <p className="mt-0.5 text-[0.72rem] text-[#748195]">
              {isPendingView ? "Vehicles currently waiting for super admin approval." : "Every vehicle added by this seller account."}
            </p>
          </div>
          <button type="button" onClick={onAddVehicle} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2f80ff] px-4 text-[0.78rem] font-bold text-white transition hover:bg-[#2873e8]">
            <Plus className="h-4 w-4" />
            Add Vehicle
          </button>
        </div>
      </Card>

      <Card className="min-w-0 p-3 sm:p-3.5">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(240px,1fr)_auto] lg:items-center">
          <label className="flex h-10 min-w-0 items-center gap-2.5 rounded-lg border border-[#203041] bg-[#0b1723] px-3 focus-within:border-[#2f80ff]/60">
            <Search className="h-4 w-4 shrink-0 text-[#748195]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vehicle, stock number or VIN"
              className="min-w-0 flex-1 bg-transparent text-[0.76rem] text-[#f1f5f9] outline-none placeholder:text-[#5f6d81]"
            />
          </label>
          {!isPendingView ? (
            <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1 lg:pb-0" aria-label="Listing status filters">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatus(filter.value)}
                  className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[0.7rem] font-semibold transition ${
                    status === filter.value ? "border-[#2f80ff]/50 bg-[#2f80ff]/15 text-white" : "border-[#203041] bg-[#0b1723] text-[#8e9bad] hover:text-white"
                  }`}
                >
                  {filter.value === "all" ? <SlidersHorizontal className="h-3.5 w-3.5" /> : null}
                  {filter.label}
                  <span className="text-[0.62rem] text-[#748195]">{response.status_counts[filter.value] ?? 0}</span>
                </button>
              ))}
            </div>
          ) : (
            <span className="rounded-lg border border-[#f5b942]/25 bg-[#f5b942]/10 px-3 py-2 text-[0.68rem] font-bold text-[#f5b942]">
              Pending Review: {response.status_counts.pending_review ?? 0}
            </span>
          )}
        </div>

        {actionMessage ? (
          <div className="mt-3 rounded-lg border border-[#2f80ff]/20 bg-[#2f80ff]/10 px-3 py-2 text-[0.78rem] font-medium text-[#dcecff]">{actionMessage}</div>
        ) : null}

        <div className="mt-3 flex items-center gap-2 md:hidden">
          <span className="text-[0.64rem] text-[#748195]">Sort by</span>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as SellerListingSort);
              setPage(1);
            }}
            className="h-9 min-w-0 flex-1 rounded-lg border border-[#203041] bg-[#0b1723] px-2.5 text-[0.7rem] text-[#dce6f2] outline-none"
          >
            <option value="created_at">Date added</option>
            <option value="title">Vehicle name</option>
            <option value="status">Status</option>
            <option value="mileage">Mileage</option>
            <option value="inquiries_count">Inquiries</option>
            <option value="price">Price</option>
          </select>
          <button
            type="button"
            onClick={() => setDirection((current) => (current === "asc" ? "desc" : "asc"))}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#203041] bg-[#0b1723] text-[#a8b3c2]"
          >
            {direction === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
          </button>
        </div>
      </Card>

      {error ? (
        <Card className="p-5 text-center">
          <p className="text-sm font-semibold text-[#ff8f8f]">{error}</p>
          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="mt-3 rounded-lg bg-white/[0.06] px-4 py-2 text-xs font-bold text-white"
          >
            Try again
          </button>
        </Card>
      ) : isLoading && response.data.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[170px] animate-pulse rounded-xl border border-[#203041] bg-[#101c29]" />
          ))}
        </div>
      ) : response.data.length === 0 ? (
        <Card className="grid min-h-[290px] place-items-center p-6 text-center">
          <div>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#2f80ff]/12 text-[#66a3ff]">
              <CarFront className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-base font-bold text-white">{response.status_counts.all ? "No matching listings" : "Your inventory is empty"}</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#748195]">
              {response.status_counts.all ? "Try another search or status filter." : "Add your first vehicle and it will appear here for platform review."}
            </p>
            {!response.status_counts.all ? (
              <button type="button" onClick={onAddVehicle} className="mt-4 rounded-lg bg-[#2f80ff] px-4 py-2.5 text-xs font-bold text-white">
                Add first vehicle
              </button>
            ) : null}
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {response.data.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                activeMenuId={activeMenuId}
                onToggleMenu={handleOpenMenu}
                onView={handleViewListing}
                onSold={handleSoldListing}
                onDelete={handleDeletePrompt}
              />
            ))}
          </div>

          <Card className="hidden min-w-0 overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left">
                <thead className="bg-[#0d1824]">
                  <tr className="text-[0.62rem] uppercase tracking-[0.11em]">
                    <th className="px-4 py-3">
                      <SortableHeading label="Vehicle" column="title" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3">
                      <SortableHeading label="Status" column="status" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3">
                      <SortableHeading label="Mileage" column="mileage" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3">
                      <SortableHeading label="Inquiries" column="inquiries_count" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3">
                      <SortableHeading label="Price" column="price" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3">
                      <SortableHeading label="Added" column="created_at" sort={sort} direction={direction} onSort={handleSort} />
                    </th>
                    <th className="px-3 py-3 text-right font-bold text-[#748195]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {response.data.map((listing) => (
                    <tr key={listing.id} className="transition hover:bg-white/[0.025]">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-11 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-[#0a1622]">
                            <ListingImage listing={listing} />
                          </div>
                          <div className="min-w-0">
                            <strong className="block max-w-[240px] truncate text-[0.76rem] text-[#f1f5f9]">{formatVehicleName(listing)}</strong>
                            <span className="mt-0.5 block text-[0.64rem] text-[#748195]">{getListingSubtitle(listing)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge tone={getVehicleStatusTone(listing.status)}>{formatVehicleStatusLabel(listing.status)}</Badge>
                      </td>
                      <td className="px-3 py-2.5 text-[0.72rem] text-[#a8b3c2]">
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-[#5f7187]" />
                          {formatNumber(listing.mileage ?? undefined)} km
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[0.74rem] font-semibold text-[#f1f5f9]">{formatNumber(listing.inquiries_count)}</td>
                      <td className="px-3 py-2.5 text-[0.74rem] font-bold text-[#f1f5f9]">{formatCurrency(listing.price, listing.currency)}</td>
                      <td className="px-3 py-2.5 text-[0.68rem] text-[#8e9bad]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDateShort(listing.created_at)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <ListingActions
                          listing={listing}
                          activeMenuId={activeMenuId}
                          onToggleMenu={handleOpenMenu}
                          onView={handleViewListing}
                          onSold={handleSoldListing}
                          onDelete={handleDeletePrompt}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {response.meta.last_page > 1 ? (
            <div className="flex items-center justify-between rounded-xl border border-[#203041] bg-[#101c29] px-3 py-2">
              <span className="text-[0.68rem] text-[#748195]">
                Page {response.meta.current_page} of {response.meta.last_page}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[#203041] text-[#a8b3c2] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= response.meta.last_page}
                  onClick={() => setPage((current) => current + 1)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[#203041] text-[#a8b3c2] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <SoldListingModal listing={soldListing} isSaving={isActionSaving} onClose={() => setSoldListing(null)} onConfirm={handleConfirmSold} />
      <DeleteListingModal listing={deleteListing} isDeleting={isActionSaving} onClose={() => setDeleteListing(null)} onConfirm={handleConfirmDelete} />
    </section>
  );
}
