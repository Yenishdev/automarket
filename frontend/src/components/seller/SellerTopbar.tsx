import { useDeferredValue, useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock3,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Truck,
  UserRound,
} from "lucide-react";
import { SellerLanguageSwitcher } from "./SellerLanguageSwitcher";
import { Badge } from "./SellerDashboardPrimitives";

export type SellerSearchItem = {
  id: string;
  type: "listing" | "inquiry";
  title: string;
  subtitle: string;
  targetId: string;
};

export type SellerNotification = {
  id: string;
  type: "approval" | "inquiry";
  title: string;
  detail: string;
};

type SellerTopbarProps = {
  sellerName: string;
  sellerEmail: string;
  avatarUrl?: string | null;
  liveState: "syncing" | "live" | "idle";
  sellerStatus: "Verified" | "Pending Review";
  isSidebarCollapsed: boolean;
  isTopbarFixed: boolean;
  searchItems: SellerSearchItem[];
  notifications: SellerNotification[];
  onToggleNavigation: () => void;
  onOpenProfile: () => void;
  onAddVehicle: () => void;
  onLogout: () => Promise<void>;
};

export function SellerTopbar({
  sellerName,
  sellerEmail,
  avatarUrl,
  liveState,
  sellerStatus,
  isSidebarCollapsed,
  isTopbarFixed,
  searchItems,
  notifications,
  onToggleNavigation,
  onOpenProfile,
  onAddVehicle,
  onLogout,
}: SellerTopbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePanel, setActivePanel] = useState<"search" | "notifications" | "profile" | null>(null);
  const [notificationsSeen, setNotificationsSeen] = useState(false);
  const topbarRef = useRef<HTMLElement>(null);
  const deferredQuery = useDeferredValue(searchQuery.trim().toLowerCase());
  const initials = sellerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const filteredSearchItems = deferredQuery
    ? searchItems
        .filter((item) => `${item.title} ${item.subtitle} ${item.type}`.toLowerCase().includes(deferredQuery))
        .slice(0, 8)
    : [];
  const unreadCount = notificationsSeen ? 0 : notifications.length;
  const liveLabel = liveState === "live" ? "Live" : liveState === "syncing" ? "Syncing" : "Idle";

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!topbarRef.current?.contains(event.target as Node)) {
        setActivePanel(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePanel(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const openSearchResult = (item: SellerSearchItem) => {
    document.getElementById(item.targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setSearchQuery("");
    setActivePanel(null);
  };

  return (
    <header
      ref={topbarRef}
      className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 rounded-[10px] border border-[#203041] bg-[#0b1724]/95 p-2 shadow-[0_12px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl lg:grid-cols-[auto_minmax(180px,1fr)_auto] lg:gap-3"
    >
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-[#203041] bg-[#081522] text-[#dce6f2] transition hover:border-[#2f80ff]/40 hover:bg-[#0f1d2c]"
          aria-label={isSidebarCollapsed ? "Expand navigation" : "Toggle navigation"}
          onClick={onToggleNavigation}
        >
          <Menu className="h-[18px] w-[18px] lg:hidden" />
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="hidden h-[18px] w-[18px] lg:block" />
          ) : (
            <PanelLeftClose className="hidden h-[18px] w-[18px] lg:block" />
          )}
        </button>

        <Badge tone={liveState === "live" ? "green" : liveState === "syncing" ? "yellow" : "slate"}>{liveLabel}</Badge>
      </div>

      <div className="relative col-span-2 row-start-2 h-11 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:w-full lg:max-w-[560px] lg:justify-self-start">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#748195]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            setActivePanel("search");
          }}
          onFocus={() => setActivePanel("search")}
          placeholder="Search listings, inquiries, messages..."
          aria-label="Search seller dashboard"
          aria-expanded={activePanel === "search" && Boolean(searchQuery.trim())}
          className="h-11 min-w-0 rounded-full border border-[#203041] bg-[#081522] py-0 pl-10 pr-3 text-[0.82rem] text-[#edf3ff] outline-none transition placeholder:text-[#748195] focus:border-[#2f80ff]/45 focus:ring-2 focus:ring-[#2f80ff]/10"
        />

        {activePanel === "search" && searchQuery.trim() ? (
          <div className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 max-h-[320px] overflow-y-auto rounded-2xl border border-[#203041] bg-[#0b1724] p-1.5 shadow-[0_20px_55px_rgba(0,0,0,0.32)]">
            {filteredSearchItems.length ? (
              filteredSearchItems.map((item) => {
                const ItemIcon = item.type === "listing" ? Truck : MessageSquare;

                return (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    className="grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.05]"
                    onClick={() => openSearchResult(item)}
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#14263a] text-[#79adff]">
                      <ItemIcon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-[0.78rem] font-semibold text-[#e8eef7]">{item.title}</strong>
                      <span className="mt-0.5 block truncate text-[0.67rem] text-[#8fa0b7]">{item.subtitle}</span>
                    </span>
                    <span className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-[#5f7187]">{item.type}</span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-5 text-center text-[0.76rem] text-[#8fa0b7]">No matching listings or inquiries.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-end gap-1.5 lg:col-start-3 lg:gap-2">
        <div className="relative">
          <button
            type="button"
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#203041] bg-[#081522] text-[#dce6f2] transition hover:border-[#2f80ff]/40 hover:bg-[#0f1d2c]"
            aria-label="Notifications"
            aria-expanded={activePanel === "notifications"}
            onClick={() => {
              setNotificationsSeen(true);
              setActivePanel((current) => (current === "notifications" ? null : "notifications"));
            }}
          >
            <Bell className="h-[17px] w-[17px]" />
            {unreadCount ? (
              <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[#0b1724] bg-[#ef5350] px-1 text-[9px] font-bold leading-none text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </button>

          {activePanel === "notifications" ? (
            <section
              className={`fixed left-2.5 right-2.5 z-50 overflow-hidden rounded-2xl border border-[#203041] bg-[#0b1724] shadow-[0_20px_55px_rgba(0,0,0,0.32)] sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[340px] ${
                isTopbarFixed ? "top-[58px]" : "top-[158px]"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/[0.07] px-3.5 py-3">
                <div>
                  <h2 className="text-[0.84rem] font-bold text-white">Notifications</h2>
                  <p className="mt-0.5 text-[0.64rem] text-[#8fa0b7]">Live seller activity</p>
                </div>
                <CheckCircle2 className="h-[17px] w-[17px] text-[#59d46f]" />
              </div>
              <div className="max-h-[330px] overflow-y-auto p-1.5">
                {notifications.length ? (
                  notifications.map((notification) => {
                    const NotificationIcon = notification.type === "approval" ? Clock3 : MessageSquare;

                    return (
                      <article key={notification.id} className="grid grid-cols-[32px_minmax(0,1fr)] gap-2 rounded-xl px-2.5 py-2.5 hover:bg-white/[0.05]">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#14263a] text-[#79adff]">
                          <NotificationIcon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <strong className="block text-[0.76rem] font-semibold leading-5 text-[#e8eef7]">{notification.title}</strong>
                          <span className="mt-0.5 block text-[0.67rem] leading-5 text-[#8fa0b7]">{notification.detail}</span>
                        </span>
                      </article>
                    );
                  })
                ) : (
                  <p className="px-3 py-7 text-center text-[0.75rem] text-[#8fa0b7]">You are all caught up.</p>
                )}
              </div>
            </section>
          ) : null}
        </div>

        <SellerLanguageSwitcher />

        <div className="relative min-w-0">
          <button
            type="button"
            className="flex min-w-0 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-white/[0.05]"
            aria-label="Open seller profile menu"
            aria-expanded={activePanel === "profile"}
            onClick={() => setActivePanel((current) => (current === "profile" ? null : "profile"))}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(145deg,#17487d,#116176)] text-[0.7rem] font-bold text-white ring-1 ring-[#E5E7EB]">
              {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initials || "SE"}
            </span>
            <span className="hidden min-w-0 sm:block lg:max-w-[118px] 2xl:max-w-[190px]">
              <strong className="block truncate text-[0.78rem] leading-tight text-[#e8eef7]">{sellerName}</strong>
              <span className="mt-0.5 hidden truncate text-[0.66rem] leading-tight text-[#8fa0b7] 2xl:block">{sellerEmail}</span>
              <span className={`mt-1 block w-fit rounded-full px-2.5 py-1 text-[0.58rem] font-bold leading-none ${sellerStatus === "Verified" ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEF3C7] text-[#92400E]"}`}>
                {sellerStatus}
              </span>
            </span>
            <ChevronDown className="hidden h-4 w-4 shrink-0 text-[#748195] xl:block" />
          </button>

          {activePanel === "profile" ? (
            <section
              className={`fixed left-2.5 right-2.5 z-50 overflow-hidden rounded-xl border border-[#203041] bg-[#0b1724] shadow-[0_20px_55px_rgba(0,0,0,0.48)] sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+8px)] sm:w-[280px] ${
                isTopbarFixed ? "top-[58px]" : "top-[158px]"
              }`}
            >
              <div className="border-b border-white/[0.07] p-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(145deg,#17487d,#116176)] text-[0.74rem] font-bold text-white">
                    {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initials || "SE"}
                  </span>
                  <span className="min-w-0">
                    <strong className="block truncate text-[0.82rem] text-white">{sellerName}</strong>
                    <span className="mt-0.5 block truncate text-[0.67rem] text-[#8fa0b7]">{sellerEmail}</span>
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-white/[0.035] px-2.5 py-2">
                  <span className="text-[0.68rem] text-[#8fa0b7]">Account status</span>
                  <span className={`rounded-full px-2.5 py-1 text-[0.62rem] font-bold ${sellerStatus === "Verified" ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEF3C7] text-[#92400E]"}`}>
                    {sellerStatus}
                  </span>
                </div>
              </div>
              <div className="grid p-1.5">
                <button
                  type="button"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-left text-[0.74rem] font-medium text-[#c7d3e5] transition hover:bg-white/[0.05] hover:text-white"
                  onClick={() => {
                    setActivePanel(null);
                    onOpenProfile();
                  }}
                >
                  <UserRound className="h-4 w-4 text-[#748195]" />
                  Profile
                </button>
                <button
                  type="button"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-left text-[0.74rem] font-semibold text-[#ff8f8f] transition hover:bg-[#ef5350]/10"
                  onClick={onLogout}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </section>
          ) : null}
        </div>

        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2f80ff] px-3 text-[0.8rem] font-bold text-white shadow-[0_8px_22px_rgba(47,128,255,0.2)] transition hover:bg-[#3d8aff] xl:px-4"
          onClick={onAddVehicle}
        >
          <Plus className="h-[17px] w-[17px]" />
          <span className="hidden xl:inline">Add Vehicle</span>
        </button>
      </div>
    </header>
  );
}
