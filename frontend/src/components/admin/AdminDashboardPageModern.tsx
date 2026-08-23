import { useState, type CSSProperties, type ComponentType } from "react";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  X,
} from "lucide-react";
import { adminSidebarGroups } from "./AdminSidebarNavigation";
import type { AdminDashboardPageProps } from "./adminDashboardTypes";

function SidebarBadge({ value }: { value: string }) {
  return <span className="ml-auto rounded-full bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{value}</span>;
}

function SidebarItemButton({
  label,
  icon: Icon,
  badge,
  active,
  collapsed,
  onClick,
}: {
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string;
  active: boolean;
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${
        active
          ? "border-[#284569] bg-[#16233a] text-white shadow-[inset_3px_0_0_#2f80ff]"
          : "border-transparent bg-transparent text-[#9aa8ba] hover:bg-white/[0.045] hover:text-[#f3f7ff]"
      } ${collapsed ? "justify-center px-0" : ""}`}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <span
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${
          active ? "border-[#2f80ff]/25 bg-[#2f80ff]/12 text-[#79adff]" : "border-[#203041] bg-[#081522] text-[#8fa0b7]"
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      {!collapsed ? <span className="min-w-0 text-[11px] font-semibold leading-tight">{label}</span> : null}
      {!collapsed && badge ? <SidebarBadge value={badge} /> : null}
    </button>
  );
}

export function AdminDashboardPageView({
  adminSessionUser,
  topbarTime,
  isLoadingDashboard: _isLoadingDashboard,
  isSidebarExpanded,
  setIsSidebarExpanded,
  isMobileSidebarOpen,
  setIsMobileSidebarOpen,
  activeSidebarSection,
  setActiveSidebarSection,
  activeDashboardRange: _activeDashboardRange,
  setActiveDashboardRange: _setActiveDashboardRange,
  showProfileMenu,
  setShowProfileMenu,
  handleAdminLogout,
  setToastMessage,
}: AdminDashboardPageProps) {
  const [isDesktopSidebarProfileOpen, setIsDesktopSidebarProfileOpen] = useState(false);
  const sidebarWidth = isSidebarExpanded ? 278 : 88;
  const headerHeight = 64;
  const adminName = adminSessionUser?.name?.trim() || "Admin Name";
  const adminInitial = adminName.charAt(0).toUpperCase() || "A";
  const timeLabel = topbarTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sidebarNavigation = (
    <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-2" aria-label="Super admin navigation">
      <div className="grid gap-3">
        {adminSidebarGroups.map((group) => {
          const hasChildren = Boolean(group.children?.length);

          return (
            <section key={group.label} className="grid gap-1">
              <div className={`flex items-center gap-2 px-3 ${isSidebarExpanded ? "" : "justify-center px-0"}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-[#3b4b62]" />
                {isSidebarExpanded ? <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#7b8ba0]">{group.label}</p> : null}
              </div>

              <div className="grid gap-1">
                {group.items.map((item) => (
                  <SidebarItemButton
                    key={item.id}
                    label={item.label}
                    icon={item.icon}
                    badge={item.badge}
                    active={activeSidebarSection === item.id}
                    collapsed={!isSidebarExpanded}
                    onClick={() => {
                      setActiveSidebarSection(item.id);
                      setToastMessage(`${item.label} selected.`);
                      setIsMobileSidebarOpen(false);
                    }}
                  />
                ))}

                {hasChildren ? (
                  <div className={`grid gap-1 ${isSidebarExpanded ? "pl-4" : ""}`}>
                    {group.children!.map((item) => (
                      <SidebarItemButton
                        key={item.id}
                        label={item.label}
                        icon={item.icon}
                        badge={item.badge}
                        active={activeSidebarSection === item.id}
                        collapsed={!isSidebarExpanded}
                        onClick={() => {
                          setActiveSidebarSection(item.id);
                          setToastMessage(`${item.label} selected.`);
                          setIsMobileSidebarOpen(false);
                        }}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
    </nav>
  );

  return (
    <main
      className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#07111d] text-[#f3f7ff]"
      style={
        {
          ["--sidebar-width" as string]: `${sidebarWidth}px`,
          ["--header-height" as string]: `${headerHeight}px`,
        } as CSSProperties
      }
    >
      <header className="fixed inset-x-0 top-0 z-50 h-[64px] border-b border-[#203041] bg-[#0b1220]/95 text-[#f3f7ff] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1800px] items-stretch">
          <div
            className={`hidden flex-none items-center gap-3 border-r border-[#1a2435] bg-[#0b1220] lg:flex ${
              isSidebarExpanded ? "px-4" : "justify-center px-2"
            }`}
            style={{ width: "var(--sidebar-width)" }}
          >
            {isSidebarExpanded ? (
              <div className="min-w-0">
                <strong className="block truncate text-[0.98rem] font-extrabold leading-none tracking-[0.02em] text-white">UAE AUTO BAZAAR</strong>
                <span className="mt-1 block truncate text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#8fa0b7]">
                  Super Admin Console
                </span>
              </div>
            ) : (
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-[0.76rem] font-black tracking-[0.1em] text-[#67e8f9]">
                UA
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsSidebarExpanded((current) => !current)}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white ${
                isSidebarExpanded ? "ml-auto" : ""
              }`}
              aria-label={isSidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              {isSidebarExpanded ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-3 px-4 lg:px-5">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#203041] bg-[#081522] text-[#dce6f2] shadow-sm transition hover:bg-[#101c29] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <label className="hidden h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#203041] bg-[#081522] px-3 shadow-[0_1px_0_rgba(15,23,42,0.02)] focus-within:border-[#2f80ff]/45 sm:flex lg:max-w-[520px]">
              <Search className="h-4 w-4 text-[#8fa0b7]" />
              <input
                type="text"
                placeholder="Search users, vehicles, VIN, listing ID..."
                className="min-w-0 flex-1 bg-transparent text-[0.82rem] text-[#f3f7ff] outline-none placeholder:text-[#748195]"
              />
              <span className="rounded-md border border-[#e5e7eb] bg-white px-1.5 py-0.5 text-[0.66rem] font-semibold text-[#94a3b8]">⌘ K</span>
            </label>

            <div className="hidden items-center rounded-xl border border-[#203041] bg-[#081522] px-3 py-2 text-[0.72rem] font-semibold text-[#9aa8ba] md:inline-flex">
              {timeLabel}
            </div>

            <div className="ml-auto flex items-center gap-2 lg:gap-3">
              <button
                type="button"
                className="hidden items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-[0.8rem] font-medium text-white shadow-[0_10px_20px_rgba(37,99,235,0.22)] transition hover:bg-[#1d4ed8] md:inline-flex"
                onClick={() => setToastMessage("Add vehicle coming soon.")}
              >
                <Plus className="h-4 w-4" />
                <span>Add Vehicle</span>
              </button>

              <button
                type="button"
                className="relative grid h-10 w-10 place-items-center rounded-lg border border-[#e5e7eb] bg-white text-[#475569] shadow-sm transition hover:bg-[#f8fafc]"
                onClick={() => setToastMessage("Notifications center coming soon.")}
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#ef4444]" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#ef4444] text-[10px] font-bold text-white">12</span>
              </button>

              <button
                type="button"
                className="relative hidden h-10 w-10 items-center justify-center rounded-lg border border-[#e5e7eb] bg-white text-[#475569] shadow-sm transition hover:bg-[#f8fafc] sm:inline-flex"
                onClick={() => setToastMessage("Messages center coming soon.")}
                aria-label="Messages"
              >
                <MessageSquare className="h-4 w-4" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#ef4444] text-[10px] font-bold text-white">8</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setShowProfileMenu((current) => !current);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-2 py-1.5 text-left shadow-sm transition hover:bg-[#f8fafc]"
                >
                  <div className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-[#dbeafe] text-[0.72rem] font-semibold text-[#1d4ed8]">
                    {adminInitial}
                    <span className="absolute bottom-0.5 right-0.5 h-2 w-2 rounded-full border border-white bg-[#16a34a]" />
                  </div>
                  <span className="hidden min-w-0 text-left md:block">
                    <span className="block truncate text-[0.82rem] font-semibold text-[#111827]">{adminName}</span>
                    <span className="block truncate text-[0.72rem] text-[#2563eb]">Super Admin</span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#94a3b8]" />
                </button>

                {showProfileMenu ? (
                  <div
                    className="absolute right-0 top-[calc(100%+0.4rem)] z-30 w-44 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_18px_40px_rgba(15,23,42,0.12)]"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="flex w-full items-center px-3 py-2 text-[12px] text-[#334155] transition hover:bg-[#f8fafc]"
                      onClick={() => {
                        setShowProfileMenu(false);
                        setToastMessage("Profile coming soon.");
                      }}
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      className="flex w-full items-center px-3 py-2 text-[12px] text-[#dc2626] transition hover:bg-[#fef2f2]"
                      onClick={() => {
                        setShowProfileMenu(false);
                        void handleAdminLogout();
                      }}
                    >
                      Log out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      {isMobileSidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
          aria-label="Close sidebar backdrop"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed left-0 z-50 flex w-[min(280px,86vw)] flex-col border-r border-[#1a2435] bg-[#0b1220] shadow-[18px_0_50px_rgba(0,0,0,0.24)] transition-transform duration-300 lg:hidden ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ top: "var(--header-height)", height: "calc(100vh - var(--header-height))" }}
        aria-hidden={!isMobileSidebarOpen}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-end border-b border-white/8 px-4">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(false)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-[#cbd5e1] transition hover:bg-white/10 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sidebarNavigation}

        <div className="mt-auto border-t border-white/8 p-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-left transition hover:bg-white/[0.06]"
            onClick={() => setShowProfileMenu((current) => !current)}
          >
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dbeafe] text-[0.75rem] font-semibold text-[#1d4ed8]">{adminInitial}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.82rem] font-semibold text-white">{adminName}</p>
              <p className="truncate text-[0.72rem] text-[#9aa8ba]">Super Admin</p>
            </div>
          </button>
        </div>
      </aside>

      <aside
        className="fixed left-0 z-20 hidden flex-col border-r border-[#1a2435] bg-[#0b1220] lg:flex"
        style={{ top: "var(--header-height)", width: `${sidebarWidth}px`, height: "calc(100vh - var(--header-height))" }}
        aria-hidden="true"
      >
        {sidebarNavigation}

        <div className="mt-auto border-t border-white/8 p-4">
          <button
            type="button"
            className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-left transition hover:bg-white/[0.06] ${
              isSidebarExpanded ? "" : "justify-center px-0"
            }`}
            onClick={() => setIsDesktopSidebarProfileOpen((current) => !current)}
          >
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dbeafe] text-[0.75rem] font-semibold text-[#1d4ed8]">{adminInitial}</div>
            {isSidebarExpanded ? (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.82rem] font-semibold text-white">{adminName}</p>
                <p className="truncate text-[0.72rem] text-[#9aa8ba]">Super Admin</p>
              </div>
            ) : null}
            {isSidebarExpanded ? <ChevronDown className="h-4 w-4 text-[#94a3b8]" /> : null}
          </button>

          {isDesktopSidebarProfileOpen && isSidebarExpanded ? (
            <button
              type="button"
              className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[0.8rem] text-[#9aa8ba] transition hover:bg-white/[0.05] hover:text-white"
              onClick={handleAdminLogout}
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          ) : null}
        </div>
      </aside>

      <div className="pt-[var(--header-height)] lg:pl-[var(--sidebar-width)]">
        <div className="min-h-[calc(100vh-var(--header-height))] bg-[#f6f8fc]" />
      </div>
    </main>
  );
}
