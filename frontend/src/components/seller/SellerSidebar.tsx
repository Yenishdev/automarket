import {
  ChevronRight,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  Truck,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";

type SellerView = "overview" | "listing-analytics" | "listings" | "pending-listings" | "add-vehicle" | "leads" | "profile";

type SellerMenuChild = {
  label: string;
  view: SellerView;
  path: string;
};

type SellerMenuItem = {
  label: string;
  icon: LucideIcon;
  view?: SellerView;
  path?: string;
  children?: SellerMenuChild[];
};

type SellerSidebarProps = {
  activeView: SellerView;
  isMobileNavOpen: boolean;
  isCollapsed: boolean;
  onCloseMobileNav: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => Promise<void>;
  portalLabel?: string;
  basePath?: string;
};

function buildMenuGroups(basePath: string): Array<{ label: string; items: SellerMenuItem[] }> {
  const path = (suffix = "") => `${basePath}${suffix}`;

  return [
    {
      label: "Workspace",
      items: [
        { label: "Overview", icon: LayoutDashboard, view: "overview", path: path("") },
        {
          label: "Listings",
          icon: Truck,
          view: "listings",
          path: path("/listings"),
          children: [
            { label: "All Listings", view: "listings", path: path("/listings/all") },
            { label: "Pending Products", view: "pending-listings", path: path("/listings/pending") },
          ],
        },
        { label: "Add Vehicle", icon: Plus, view: "add-vehicle", path: path("/add-vehicle") },
        { label: "Leads / Inquiries", icon: Users, view: "leads", path: path("/leads") },
        { label: "Messages", icon: MessageSquare, path: path("/messages") },
      ],
    },
    {
      label: "Management",
      items: [
        { label: "Documents", icon: Upload, path: path("/documents") },
        { label: "Payments", icon: CreditCard, path: path("/payments") },
        { label: "Settings", icon: Settings, view: "profile", path: path("/profile") },
        { label: "Support", icon: HelpCircle, path: path("/support") },
      ],
    },
  ];
}

export function SellerSidebar({
  activeView,
  isMobileNavOpen,
  isCollapsed,
  onCloseMobileNav,
  onNavigate,
  onLogout,
  portalLabel = "Seller",
  basePath = "/seller-dashboard",
}: SellerSidebarProps) {
  const menuGroups = buildMenuGroups(basePath);
  const path = (suffix = "") => `${basePath}${suffix}`;

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(280px,86vw)] flex-col border-r border-[#203041] bg-[#07121f] px-3 py-3 shadow-[18px_0_50px_rgba(0,0,0,0.28)] transition-[width,transform] duration-300 lg:translate-x-0 lg:shadow-none ${
          isCollapsed ? "lg:w-[76px]" : "lg:w-[238px]"
        } ${isMobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className={`flex h-[68px] shrink-0 items-center gap-3 border-b border-white/[0.08] px-2 ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`}>
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#25b9d7]/25 bg-[#25b9d7]/10 text-[0.78rem] font-black tracking-[0.1em] text-[#5ed7c8]">
            UA
          </div>
          <div className={`min-w-0 ${isCollapsed ? "lg:hidden" : ""}`}>
            <strong className="block text-[0.88rem] font-extrabold leading-tight text-[#f3f7ff]">UAE AUTO BAZAAR</strong>
            <span className="mt-1 block text-[0.61rem] font-semibold uppercase tracking-[0.2em] text-[#748195]">SELLER PORTAL</span>
          </div>
          <button
            type="button"
            className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#a8b3c2] transition hover:bg-white/[0.06] hover:text-white lg:hidden"
            aria-label="Close navigation"
            onClick={onCloseMobileNav}
          >
            <span className="text-[1.1rem] leading-none">×</span>
          </button>
        </div>

        <nav className={`min-h-0 flex-1 py-3 ${isCollapsed ? "lg:overflow-visible" : "overflow-y-auto"}`} aria-label={`${portalLabel} navigation`}>
          {menuGroups.map((group, groupIndex) => (
            <div key={group.label} className={groupIndex > 0 ? "mt-4" : ""}>
              <p className={`mb-1.5 px-3 text-[0.61rem] font-bold uppercase tracking-[0.18em] text-[#5f6d81] ${isCollapsed ? "lg:hidden" : ""}`}>{group.label}</p>
              <div className="grid gap-1">
                {group.items.map((item) => {
                  const isActive = item.view === activeView || item.children?.some((child) => child.view === activeView) === true;

                  return (
                    <div key={item.label} className="group/sidebar-item relative">
                      <button
                        type="button"
                        className={`group grid h-10 w-full grid-cols-[18px_minmax(0,1fr)_auto_14px] items-center gap-2.5 rounded-lg border px-3 text-left text-[0.8rem] font-medium transition ${
                          isCollapsed ? "lg:grid-cols-1 lg:place-items-center lg:px-0" : ""
                        } ${
                          isActive
                            ? "border-[#2f80ff]/35 bg-[linear-gradient(90deg,rgba(47,128,255,0.2),rgba(47,128,255,0.08))] text-white shadow-[inset_3px_0_0_#2f80ff]"
                            : "border-transparent text-[#9aa8ba] hover:bg-white/[0.045] hover:text-[#f3f7ff]"
                        }`}
                        onClick={() => {
                          if (item.path) onNavigate(item.path);
                          onCloseMobileNav();
                        }}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <item.icon className={`h-[17px] w-[17px] ${isActive ? "text-[#66a3ff]" : "text-[#748195] group-hover:text-[#a8b3c2]"}`} />
                        <span className={`min-w-0 truncate ${isCollapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                        {isActive ? <ChevronRight className={`h-3.5 w-3.5 text-[#66a3ff] ${isCollapsed ? "lg:hidden" : ""}`} /> : null}
                      </button>

                      {item.children ? (
                        <div className={`ml-[21px] mt-1 grid gap-0.5 border-l border-[#203041] pl-3 ${isCollapsed ? "lg:hidden" : ""}`}>
                          {item.children.map((child) => {
                            const isChildActive = child.view === activeView;

                            return (
                              <button
                                key={child.label}
                                type="button"
                                onClick={() => {
                                  onNavigate(child.path);
                                  onCloseMobileNav();
                                }}
                                className={`flex h-7 items-center gap-2 rounded-md px-2 text-left text-[0.63rem] font-semibold transition ${
                                  isChildActive ? "bg-[#2f80ff]/12 text-[#79adff]" : "text-[#748195] hover:bg-white/[0.04] hover:text-[#dce6f2]"
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${isChildActive ? "bg-[#2f80ff]" : "bg-[#405064]"}`} />
                                {child.label}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}

                      {item.children && isCollapsed ? (
                        <div className="invisible absolute left-[calc(100%+12px)] top-0 z-50 hidden w-48 translate-x-1 flex-col rounded-xl border border-[#29405a] bg-[#0b1723] p-2 opacity-0 shadow-[0_18px_45px_rgba(0,0,0,0.42)] transition duration-150 group-hover/sidebar-item:visible group-hover/sidebar-item:translate-x-0 group-hover/sidebar-item:opacity-100 group-focus-within/sidebar-item:visible group-focus-within/sidebar-item:translate-x-0 group-focus-within/sidebar-item:opacity-100 lg:flex">
                          <div className="border-b border-white/[0.07] px-2 pb-2 pt-1">
                            <span className="block text-[0.6rem] font-bold uppercase tracking-[0.15em] text-[#5f7187]">Listings</span>
                            <span className="mt-0.5 block text-[0.72rem] font-semibold text-[#e8eef7]">Inventory workspace</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate(path("/listings"));
                              onCloseMobileNav();
                            }}
                            className={`mt-1 flex h-8 items-center gap-2 rounded-lg px-2.5 text-left text-[0.66rem] font-semibold transition ${
                              activeView === "listing-analytics" ? "bg-[#2f80ff]/15 text-[#79adff]" : "text-[#9aa8ba] hover:bg-white/[0.05] hover:text-white"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${activeView === "listing-analytics" ? "bg-[#2f80ff]" : "bg-[#405064]"}`} />
                            Analytics
                          </button>
                          {item.children.map((child) => (
                            <button
                              key={child.label}
                              type="button"
                              onClick={() => {
                                onNavigate(child.path);
                                onCloseMobileNav();
                              }}
                              className={`flex h-8 items-center gap-2 rounded-lg px-2.5 text-left text-[0.66rem] font-semibold transition ${
                                activeView === child.view ? "bg-[#2f80ff]/15 text-[#79adff]" : "text-[#9aa8ba] hover:bg-white/[0.05] hover:text-white"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${activeView === child.view ? "bg-[#2f80ff]" : "bg-[#405064]"}`} />
                              {child.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.08] pt-3">
          <button
            type="button"
            className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[0.8rem] font-semibold text-[#9aa8ba] transition hover:bg-[#ef5350]/10 hover:text-[#ff8f8f] ${
              isCollapsed ? "lg:justify-center lg:px-0" : ""
            }`}
            onClick={onLogout}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut className="h-[17px] w-[17px]" />
            <span className={isCollapsed ? "lg:hidden" : ""}>Logout</span>
          </button>
        </div>
      </aside>

      {isMobileNavOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden"
          aria-label={`Close ${portalLabel.toLowerCase()} navigation`}
          onClick={onCloseMobileNav}
        />
      ) : null}
    </>
  );
}
