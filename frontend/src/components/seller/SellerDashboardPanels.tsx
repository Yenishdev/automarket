import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CircleDollarSign, Clock3, Eye, Grid3X3, MessageSquare, MoreVertical, PencilLine, Rocket, Truck } from "lucide-react";
import type { SellerDashboardData } from "./sellerDashboardTypes";
import { Badge, Card, SectionHeading, StatCard } from "./SellerDashboardPrimitives";
import {
  formatCurrency,
  formatDateShort,
  formatNumber,
  formatVehicleName,
  formatVehicleStatusLabel,
  getVehicleStatusTone,
} from "./sellerDashboardUtils";

export function SellerStatsGrid({ stats }: { stats?: SellerDashboardData["stats"] }) {
  const statCards = [
    {
      label: "Total Listings",
      value: formatNumber(stats?.total_listings ?? 0),
      trend: "All products added",
      icon: Grid3X3,
      tone: "blue" as const,
    },
    {
      label: "Active Listings",
      value: formatNumber(stats?.active_listings ?? 0),
      trend: "Published or under review",
      icon: Truck,
      tone: "green" as const,
    },
    {
      label: "Pending Approval",
      value: formatNumber(stats?.pending_approval ?? 0),
      trend: "Waiting for admin review",
      icon: Clock3,
      tone: "yellow" as const,
    },
    {
      label: "Total Inquiries",
      value: formatNumber(stats?.total_inquiries ?? 0),
      trend: "Customer interested clicks",
      icon: MessageSquare,
      tone: "cyan" as const,
    },
    {
      label: "Sold in platform",
      value: formatNumber(stats?.sold_listings ?? 0),
      trend: "Completed sales only",
      icon: Rocket,
      tone: "purple" as const,
    },
    {
      label: "Estimated Revenue",
      value: formatCurrency(stats?.estimated_revenue ?? 0),
      trend: "From sold vehicles",
      icon: CircleDollarSign,
      tone: "orange" as const,
    },
  ];

  return (
    <section aria-label="Dashboard statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {statCards.map((card) => (
        <StatCard
          key={card.label}
          icon={card.icon}
          label={card.label}
          value={card.value}
          trend={card.trend}
          tone={card.tone}
        />
      ))}
    </section>
  );
}

export function VehicleStatusCard({ data }: { data: readonly { name: string; value: number; color: string }[] }) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Card className="flex min-h-0 flex-col gap-4 overflow-hidden">
      <SectionHeading title="Vehicle Status Breakdown" action={<Badge tone="slate">Live data</Badge>} />

      <div className="relative h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={78} paddingAngle={2}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#101c29",
                border: "1px solid #203041",
                borderRadius: 8,
                color: "#f1f5f9",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <strong className="text-[2rem] font-black leading-none text-[#f3f7ff]">{total}</strong>
          <span className="mt-1 text-[0.8rem] font-medium text-[#9fb0ce]">Total listings</span>
        </div>
      </div>

      <div className="grid gap-2">
        {data.map((entry) => (
          <div
            key={entry.name}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-[8px] border border-white/5 bg-white/[0.03] px-3 py-2"
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="min-w-0 truncate text-[0.85rem] text-[#c7d3e5]">{entry.name}</span>
            <strong className="text-[0.85rem] font-semibold text-[#f3f7ff]">{entry.value}</strong>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function LeadPerformanceCard({ data }: { data?: SellerDashboardData["lead_trend"] }) {
  const trend = data ?? [];
  const totalLeads = trend.reduce((total, point) => total + point.leads, 0);
  const converted = trend.reduce((total, point) => total + point.converted, 0);

  return (
    <Card className="min-w-0 overflow-hidden">
      <SectionHeading title="Lead Performance" action={<Badge tone="cyan">Last 7 days</Badge>} />
      <div className="mt-3 flex items-center gap-5 border-b border-white/[0.06] pb-3">
        <div><span className="block text-[0.62rem] uppercase tracking-[0.14em] text-[#748195]">Total leads</span><strong className="mt-0.5 block text-lg font-black text-white">{totalLeads}</strong></div>
        <div><span className="block text-[0.62rem] uppercase tracking-[0.14em] text-[#748195]">Converted</span><strong className="mt-0.5 block text-lg font-black text-[#59d46f]">{converted}</strong></div>
        <div><span className="block text-[0.62rem] uppercase tracking-[0.14em] text-[#748195]">Conversion</span><strong className="mt-0.5 block text-lg font-black text-[#25b9d7]">{totalLeads ? `${((converted / totalLeads) * 100).toFixed(1)}%` : "0%"}</strong></div>
      </div>
      <div className="mt-2 h-[210px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 10, right: 8, left: -26, bottom: 0 }}>
            <defs>
              <linearGradient id="overviewLeadArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2f80ff" stopOpacity={0.34} /><stop offset="100%" stopColor="#2f80ff" stopOpacity={0.02} /></linearGradient>
              <linearGradient id="overviewNewArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#25b9d7" stopOpacity={0.2} /><stop offset="100%" stopColor="#25b9d7" stopOpacity={0.01} /></linearGradient>
            </defs>
            <CartesianGrid stroke="#203041" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} />
            <Tooltip contentStyle={{ background: "#081522", border: "1px solid #29405a", borderRadius: 8, color: "#f1f5f9", fontSize: 11 }} />
            <Legend iconType="circle" iconSize={7} wrapperStyle={{ color: "#a8b3c2", fontSize: 10 }} />
            <Area type="monotone" dataKey="leads" name="All leads" stroke="#2f80ff" strokeWidth={2.2} fill="url(#overviewLeadArea)" />
            <Area type="monotone" dataKey="new" name="New" stroke="#25b9d7" strokeWidth={1.8} fill="url(#overviewNewArea)" />
            <Area type="monotone" dataKey="converted" name="Converted" stroke="#59d46f" strokeWidth={2} fill="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function SalesSummaryCard({ stats }: { stats?: SellerDashboardData["stats"] }) {
  const soldListings = stats?.sold_listings ?? 0;
  const estimatedRevenue = formatCurrency(stats?.estimated_revenue ?? 0);
  const averageSoldPrice = formatCurrency(stats?.average_sold_price ?? 0);
  const averageListingPrice = formatCurrency(stats?.average_listing_price ?? 0);
  const activeListings = stats?.active_listings ?? 0;
  const pendingApproval = stats?.pending_approval ?? 0;

  return (
    <Card className="flex flex-col gap-4">
      <SectionHeading title="Sales Summary" action={<Badge tone="green">Live data</Badge>} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article className="rounded-[8px] border border-white/5 bg-white/[0.03] p-3">
          <span className="text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Sold in platform</span>
          <strong className="mt-2 block text-[1.4rem] font-black text-[#f3f7ff]">{soldListings}</strong>
          <small className="mt-1 block text-[0.8rem] text-[#9fb0ce]">Completed vehicle sales</small>
        </article>
        <article className="rounded-[8px] border border-white/5 bg-white/[0.03] p-3">
          <span className="text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Estimated revenue</span>
          <strong className="mt-2 block text-[1.4rem] font-black text-[#f3f7ff]">{estimatedRevenue}</strong>
          <small className="mt-1 block text-[0.8rem] text-[#9fb0ce]">From sold listings</small>
        </article>
        <article className="rounded-[8px] border border-white/5 bg-white/[0.03] p-3">
          <span className="text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Average sold price</span>
          <strong className="mt-2 block text-[1.4rem] font-black text-[#f3f7ff]">{averageSoldPrice}</strong>
          <small className="mt-1 block text-[0.8rem] text-[#9fb0ce]">Average closed deal value</small>
        </article>
        <article className="rounded-[8px] border border-white/5 bg-white/[0.03] p-3">
          <span className="text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Average listing price</span>
          <strong className="mt-2 block text-[1.4rem] font-black text-[#f3f7ff]">{averageListingPrice}</strong>
          <small className="mt-1 block text-[0.8rem] text-[#9fb0ce]">All seller listings</small>
        </article>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-white/5 pt-3 sm:grid-cols-2">
        <div className="rounded-[8px] border border-white/5 bg-white/[0.02] p-3">
          <span className="block text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Active listings</span>
          <strong className="mt-1 block text-[1.2rem] font-bold text-[#f3f7ff]">{activeListings}</strong>
        </div>
        <div className="rounded-[8px] border border-white/5 bg-white/[0.02] p-3">
          <span className="block text-[0.72rem] uppercase tracking-[0.16em] text-[#8b99b0]">Pending approval</span>
          <strong className="mt-1 block text-[1.2rem] font-bold text-[#f3f7ff]">{pendingApproval}</strong>
        </div>
      </div>
    </Card>
  );
}

export function RecentInquiriesCard({ items }: { items?: SellerDashboardData["recent_inquiries"] }) {
  const inquiries = items ?? [];

  return (
    <Card>
      <SectionHeading
        title="Recent Inquiries"
        action={
          <button type="button" className="text-[0.85rem] font-semibold text-[#62cdf6] transition hover:text-white">
            View All
          </button>
        }
      />

      <div className="mt-4 grid gap-3">
        {inquiries.length ? (
          inquiries.map((item) => {
            const vehicleName = formatVehicleName(item.vehicle ?? undefined);
            const authorName = item.customer_name?.trim() || item.customer?.name?.trim() || "Anonymous customer";
            const message = item.message?.trim();

            return (
              <article
                key={item.id ?? `${authorName}-${vehicleName}-${item.created_at ?? ""}`}
                className="grid gap-2 rounded-[8px] border border-white/5 bg-white/[0.03] p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <strong className="block truncate text-[0.92rem] font-semibold text-[#f3f7ff]">{authorName}</strong>
                    <span className="mt-0.5 block truncate text-[0.78rem] text-[#9fb0ce]">{vehicleName}</span>
                  </div>
                  <span className="shrink-0 text-[0.74rem] text-[#8b99b0]">{formatDateShort(item.created_at)}</span>
                </div>
                <p className="text-[0.82rem] leading-6 text-[#c7d3e5]">
                  {message ? message : "No message left. Customer marked the vehicle as interested."}
                </p>
              </article>
            );
          })
        ) : (
          <p className="text-[0.84rem] leading-6 text-[#9fb0ce]">
            No inquiries yet. Customer interest will appear here in real time.
          </p>
        )}
      </div>
    </Card>
  );
}

export function ListingHealthCard({ stats }: { stats?: SellerDashboardData["stats"] }) {
  const items = [
    ["Active listings", stats?.active_listings ?? 0],
    ["Pending approval", stats?.pending_approval ?? 0],
    ["Sold in platform", stats?.sold_listings ?? 0],
    ["Total inquiries", stats?.total_inquiries ?? 0],
  ] as const;

  return (
    <Card>
      <SectionHeading title="Listing Health" action={<Badge tone="blue">Live</Badge>} />
      <div className="mt-4 grid gap-2">
        {items.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 rounded-[8px] border border-white/5 bg-white/[0.03] px-3 py-2"
          >
            <span className="text-[0.82rem] text-[#c7d3e5]">{label}</span>
            <strong className="text-[0.92rem] font-semibold text-[#f3f7ff]">{value}</strong>
          </div>
        ))}
      </div>
      <div className="mt-3 text-[0.8rem] leading-6 text-[#9fb0ce]">
        All metrics are sourced from the seller database records.
      </div>
    </Card>
  );
}

export function RecentSoldListingsCard({ listings }: { listings?: SellerDashboardData["recent_listings"] }) {
  const soldListings = (listings ?? []).filter((listing) => (listing.status ?? "").toLowerCase() === "sold").slice(0, 3);

  return (
    <Card>
      <SectionHeading title="Recent Sold Listings" />

      <div className="mt-4 grid gap-3">
        {soldListings.length ? (
          soldListings.map((listing) => {
            const name = listing.title?.trim() || formatVehicleName(listing);
            const subtitle = [listing.make, listing.model, listing.year].filter(Boolean).join(" - ");

            return (
              <div
                key={listing.id ?? `${name}-${listing.created_at ?? ""}`}
                className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 rounded-[8px] border border-white/5 bg-white/[0.03] p-3"
              >
                <div className="h-10 w-10 rounded-[8px] border border-white/5 bg-[linear-gradient(135deg,rgba(47,128,255,0.35),rgba(94,215,200,0.18))]" />
                <div className="min-w-0">
                  <strong className="block truncate text-[0.88rem] font-semibold text-[#f3f7ff]">{name}</strong>
                  <span className="mt-0.5 block truncate text-[0.78rem] text-[#9fb0ce]">{subtitle || "Sold listing"}</span>
                </div>
                <div className="text-right">
                  <strong className="block text-[0.88rem] font-semibold text-[#f3f7ff]">{formatCurrency(listing.price ?? 0)}</strong>
                  <span className="mt-0.5 block text-[0.74rem] text-[#8b99b0]">{formatDateShort(listing.created_at)}</span>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-[0.84rem] leading-6 text-[#9fb0ce]">No sold listings yet. Completed deals will appear here.</p>
        )}
      </div>
    </Card>
  );
}

export function ListingsTable({ listings }: { listings?: SellerDashboardData["recent_listings"] }) {
  const rows = listings ?? [];

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <SectionHeading
          title="Listing Overview"
          action={
            <button type="button" className="text-[0.85rem] font-semibold text-[#62cdf6] transition hover:text-white">
              View All Listings
            </button>
          }
        />
      </div>

      <div className="overflow-x-auto border-t border-white/5">
        <table className="min-w-[760px] w-full border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#8b99b0]">
                Vehicle Name
              </th>
              <th className="px-4 py-3 text-left text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#8b99b0]">
                Status
              </th>
              <th className="px-4 py-3 text-left text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#8b99b0]">
                Price
              </th>
              <th className="px-4 py-3 text-left text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#8b99b0]">
                Added
              </th>
              <th className="px-4 py-3 text-left text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#8b99b0]">
                Quick Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const name = row.title?.trim() || formatVehicleName(row);
              const meta = [row.make, row.model, row.year].filter(Boolean).join(" - ");
              const statusLabel = formatVehicleStatusLabel(row.status);

              return (
                <tr key={row.id ?? `${name}-${row.created_at ?? ""}`} className="border-t border-white/5">
                  <td className="px-4 py-4 align-middle">
                    <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3">
                      <div className="h-10 w-10 rounded-[8px] border border-white/5 bg-[linear-gradient(135deg,rgba(47,128,255,0.35),rgba(139,92,246,0.18))]" />
                      <div className="min-w-0">
                        <strong className="block truncate text-[0.88rem] font-semibold text-[#f3f7ff]">{name}</strong>
                        <span className="mt-0.5 block truncate text-[0.78rem] text-[#9fb0ce]">{meta || "Live listing"}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <Badge tone={getVehicleStatusTone(row.status)}>{statusLabel}</Badge>
                  </td>
                  <td className="px-4 py-4 align-middle text-[0.88rem] text-[#f3f7ff]">{formatCurrency(row.price ?? 0)}</td>
                  <td className="px-4 py-4 align-middle text-[0.88rem] text-[#c7d3e5]">{formatDateShort(row.created_at)}</td>
                  <td className="px-4 py-4 align-middle">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-label="View listing"
                        className="grid h-9 w-9 place-items-center rounded-[8px] border border-white/5 bg-white/[0.03] text-[#9fb0ce] transition hover:bg-white/10 hover:text-[#f3f7ff]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Edit listing"
                        className="grid h-9 w-9 place-items-center rounded-[8px] border border-white/5 bg-white/[0.03] text-[#9fb0ce] transition hover:bg-white/10 hover:text-[#f3f7ff]"
                      >
                        <PencilLine className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Promote listing"
                        className="grid h-9 w-9 place-items-center rounded-[8px] border border-white/5 bg-white/[0.03] text-[#9fb0ce] transition hover:bg-white/10 hover:text-[#f3f7ff]"
                      >
                        <Rocket className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="More actions"
                        className="grid h-9 w-9 place-items-center rounded-[8px] border border-white/5 bg-white/[0.03] text-[#9fb0ce] transition hover:bg-white/10 hover:text-[#f3f7ff]"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
