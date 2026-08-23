import { useEffect, useState, type ComponentType } from "react";
import { BadgeDollarSign, CarFront, CheckCircle2, Clock3, MessageSquare, ShoppingBag } from "lucide-react";
import { Area, AreaChart, Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "./SellerDashboardPrimitives";
import { fetchSellerListingAnalytics } from "./sellerListingsApi";
import type { SellerListingAnalyticsMetrics, SellerListingAnalyticsResponse, SellerListingTimeframe } from "./sellerListingsTypes";
import { formatCurrency, formatNumber } from "./sellerDashboardUtils";

type MetricDefinition = {
  key: keyof SellerListingAnalyticsMetrics;
  label: string;
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
  iconBackground: string;
};

const metrics: MetricDefinition[] = [
  { key: "listings", label: "Listings added", icon: CarFront, iconClass: "text-[#66a3ff]", iconBackground: "bg-[#2f80ff]/15" },
  { key: "active", label: "Active listings", icon: CheckCircle2, iconClass: "text-[#59d46f]", iconBackground: "bg-[#59d46f]/15" },
  { key: "pending", label: "Pending approval", icon: Clock3, iconClass: "text-[#f5b942]", iconBackground: "bg-[#f5b942]/15" },
  { key: "inquiries", label: "Inquiries", icon: MessageSquare, iconClass: "text-[#25b9d7]", iconBackground: "bg-[#25b9d7]/15" },
  { key: "sold", label: "Vehicles sold", icon: ShoppingBag, iconClass: "text-[#a78bfa]", iconBackground: "bg-[#8b5cf6]/15" },
  { key: "revenue", label: "Sales revenue", icon: BadgeDollarSign, iconClass: "text-[#ffb657]", iconBackground: "bg-[#ff9f32]/15" },
];

const timeframeLabels: Record<SellerListingTimeframe, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
  year: "This year",
};

const emptyMetrics: SellerListingAnalyticsMetrics = { listings: 0, active: 0, pending: 0, inquiries: 0, sold: 0, revenue: 0 };
const emptyAnalytics: SellerListingAnalyticsResponse = {
  overall: emptyMetrics,
  timeframe: "week",
  period: { from: "", to: "" },
  metrics: emptyMetrics,
  status_breakdown: { draft: 0, pending_review: 0, published: 0, sold: 0, rejected: 0 },
  trend: [],
};
const tooltipStyle = {
  background: "#081522",
  border: "1px solid #29405a",
  borderRadius: "9px",
  color: "#f1f5f9",
  fontSize: "11px",
  boxShadow: "0 16px 35px rgba(0,0,0,.3)",
};

function MetricGrid({ values }: { values: SellerListingAnalyticsMetrics }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#203041] bg-[#203041] sm:grid-cols-3 xl:grid-cols-6">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const value = metric.key === "revenue" ? formatCurrency(values[metric.key]) : formatNumber(values[metric.key]);
        return (
          <div key={metric.key} className="flex min-w-0 items-center gap-2.5 bg-[#0d1824] px-3 py-3.5">
            <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${metric.iconBackground}`}><Icon className={`h-4 w-4 ${metric.iconClass}`} /></div>
            <div className="min-w-0"><span className="block truncate text-[0.61rem] font-medium text-[#748195]">{metric.label}</span><strong className="mt-0.5 block truncate text-[0.88rem] font-extrabold text-[#f1f5f9]">{value}</strong></div>
          </div>
        );
      })}
    </div>
  );
}

function ChartHeading({ eyebrow, title, detail }: { eyebrow: string; title: string; detail: string }) {
  return <div className="mb-2.5"><p className="text-[0.58rem] font-bold uppercase tracking-[0.15em] text-[#748195]">{eyebrow}</p><div className="mt-0.5 flex items-end justify-between gap-2"><h3 className="text-[0.82rem] font-bold text-[#f1f5f9]">{title}</h3><span className="text-[0.6rem] text-[#5f7187]">{detail}</span></div></div>;
}

export function SellerListingAnalytics({ apiToken }: { apiToken: string }) {
  const [timeframe, setTimeframe] = useState<SellerListingTimeframe>("week");
  const [analytics, setAnalytics] = useState<SellerListingAnalyticsResponse>(emptyAnalytics);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");
    fetchSellerListingAnalytics(apiToken, timeframe, controller.signal)
      .then(setAnalytics)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Unable to load analytics.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [apiToken, timeframe]);

  return (
    <div className="grid min-w-0 gap-3">
      <Card className="min-w-0 p-3 sm:p-3.5">
        <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#748195]">All time</p><h2 className="mt-0.5 text-[0.9rem] font-bold text-[#f1f5f9]">Overall listing analytics</h2></div><span className="rounded-full bg-[#59d46f]/10 px-2.5 py-1 text-[0.62rem] font-bold text-[#59d46f]">Live data</span></div>
        <MetricGrid values={analytics.overall} />
      </Card>

      <Card className="min-w-0 p-3 sm:p-3.5">
        <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#2f80ff]">Performance</p><h2 className="mt-0.5 text-[0.9rem] font-bold text-[#f1f5f9]">Analytics by time frame</h2></div>
          <div className="grid grid-cols-4 rounded-lg border border-[#203041] bg-[#0a1622] p-1">{(Object.keys(timeframeLabels) as SellerListingTimeframe[]).map((option) => <button key={option} type="button" onClick={() => setTimeframe(option)} className={`h-8 rounded-md px-2 text-[0.64rem] font-semibold transition sm:px-3 ${timeframe === option ? "bg-[#2f80ff] text-white shadow-sm" : "text-[#8e9bad] hover:text-white"}`}>{timeframeLabels[option]}</button>)}</div>
        </div>
        <MetricGrid values={analytics.metrics} />
      </Card>

      {error ? <div className="rounded-xl border border-[#ef5350]/25 bg-[#ef5350]/8 px-4 py-3 text-xs text-[#ff9b9b]">{error}</div> : null}

      <div className={`grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2 ${isLoading ? "opacity-60" : ""}`}>
        <Card className="min-w-0 p-3.5">
          <ChartHeading eyebrow={timeframeLabels[timeframe]} title="Listing activity" detail="Listings, inquiries and sales" />
          <div className="h-[205px] min-w-0"><ResponsiveContainer width="100%" height="100%"><AreaChart data={analytics.trend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs><linearGradient id="listingArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2f80ff" stopOpacity={0.34} /><stop offset="100%" stopColor="#2f80ff" stopOpacity={0.02} /></linearGradient><linearGradient id="inquiryArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#25b9d7" stopOpacity={0.24} /><stop offset="100%" stopColor="#25b9d7" stopOpacity={0.01} /></linearGradient></defs>
            <CartesianGrid stroke="#203041" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} minTickGap={18} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} /><Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#3a526d", strokeDasharray: "3 3" }} /><Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: "10px", color: "#a8b3c2" }} />
            <Area type="monotone" dataKey="listings" name="Listings" stroke="#2f80ff" strokeWidth={2.2} fill="url(#listingArea)" /><Area type="monotone" dataKey="inquiries" name="Inquiries" stroke="#25b9d7" strokeWidth={2} fill="url(#inquiryArea)" /><Line type="monotone" dataKey="sold" name="Sold" stroke="#59d46f" strokeWidth={2} dot={false} />
          </AreaChart></ResponsiveContainer></div>
        </Card>

        <Card className="min-w-0 p-3.5">
          <ChartHeading eyebrow={timeframeLabels[timeframe]} title="Sales revenue" detail="Revenue with vehicles sold" />
          <div className="h-[205px] min-w-0"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={analytics.trend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#203041" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} minTickGap={18} /><YAxis yAxisId="revenue" axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} /><YAxis yAxisId="sold" orientation="right" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#748195", fontSize: 10 }} /><Tooltip contentStyle={tooltipStyle} formatter={(value, name) => name === "Revenue" ? [formatCurrency(Number(value)), name] : [value, name]} /><Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: "10px", color: "#a8b3c2" }} />
            <Bar yAxisId="revenue" dataKey="revenue" name="Revenue" fill="#ff9f32" radius={[4, 4, 0, 0]} maxBarSize={28} /><Line yAxisId="sold" type="monotone" dataKey="sold" name="Sold" stroke="#59d46f" strokeWidth={2.2} dot={{ r: 2.5, fill: "#59d46f" }} />
          </ComposedChart></ResponsiveContainer></div>
        </Card>
      </div>
    </div>
  );
}
