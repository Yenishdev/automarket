import type { Dispatch, ReactNode, SetStateAction } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  ChevronDown,
  CalendarDays,
  Cpu,
  FileCheck2,
  FileText,
  RefreshCcw,
  ShieldAlert,
  ShieldCheck,
  Store,
  Users,
  BadgeAlert,
  Clock3,
  PackageSearch,
  UserRound,
  CircleDollarSign,
} from "lucide-react";
import type { DashboardRange } from "./adminDashboardTypes";

type AdminDashboardOverviewProps = {
  activeDashboardRange: DashboardRange;
  setActiveDashboardRange: Dispatch<SetStateAction<DashboardRange>>;
  isLoadingDashboard: boolean;
  setActiveSidebarSection: Dispatch<SetStateAction<string>>;
  setToastMessage: Dispatch<SetStateAction<string>>;
};

type DashboardMetric = {
  title: string;
  value: string;
  delta: string;
  helper: string;
  icon: typeof CarFront;
  tone: "blue" | "amber" | "green" | "violet";
  target: string;
  toast: string;
};

type AttentionItem = {
  title: string;
  description: string;
  count: number;
  tone: "red" | "amber" | "blue";
  icon: typeof AlertTriangle;
  target: string;
};

type ListingRow = {
  vehicle: string;
  id: string;
  seller: string;
  price: string;
  location: string;
  status: string;
  statusTone: "green" | "amber" | "slate" | "red" | "blue";
  views: string;
  created: string;
  action: string;
};

type QueueRow = {
  label: string;
  count: number;
  icon: typeof FileCheck2;
  target: string;
};

type UserRow = {
  initials: string;
  name: string;
  role: string;
  status: string;
  statusTone: "green" | "amber" | "slate";
  joined: string;
};

type HealthRow = {
  label: string;
  status: string;
  detail: string;
  tone: "green" | "amber" | "red";
  icon: typeof Cpu;
};

type ActivityRow = {
  time: string;
  title: string;
  detail: string;
  icon: typeof Clock3;
};

type SecurityRow = {
  label: string;
  value: string;
  tone: "green" | "amber" | "red" | "blue";
  icon: typeof ShieldCheck;
};

const metricCardData: readonly DashboardMetric[] = [
  {
    title: "Active Listings",
    value: "4,231",
    delta: "+4.2%",
    helper: "vs last month",
    icon: CarFront,
    tone: "blue",
    target: "listings",
    toast: "Opening published listings.",
  },
  {
    title: "Pending Approvals",
    value: "17",
    delta: "Requires attention",
    helper: "Waiting on moderation",
    icon: FileCheck2,
    tone: "amber",
    target: "seller-approvals",
    toast: "Opening approvals queue.",
  },
  {
    title: "Active Sellers",
    value: "2,418",
    delta: "+23",
    helper: "this week",
    icon: Store,
    tone: "green",
    target: "sellers",
    toast: "Opening active sellers.",
  },
  {
    title: "Leads Today",
    value: "126",
    delta: "+12%",
    helper: "vs yesterday",
    icon: Users,
    tone: "violet",
    target: "leads",
    toast: "Opening leads.",
  },
];

const secondaryStats = [
  { label: "Brokers", value: "91", icon: Users, tone: "blue" as const },
  { label: "Customers", value: "18,204", icon: UserRound, tone: "blue" as const },
  { label: "Vehicles Sold", value: "384", icon: CarFront, tone: "green" as const },
  { label: "Flagged Accounts", value: "3", icon: BadgeAlert, tone: "red" as const },
];

const attentionItems: readonly AttentionItem[] = [
  {
    title: "Seller applications awaiting approval",
    description: "New seller accounts require verification.",
    count: 12,
    tone: "amber",
    icon: Users,
    target: "seller-approvals",
  },
  {
    title: "Vehicle listings pending moderation",
    description: "Listings waiting for admin review.",
    count: 8,
    tone: "amber",
    icon: CarFront,
    target: "approval-listings",
  },
  {
    title: "Business documents expiring soon",
    description: "Documents will expire in the next 7 days.",
    count: 4,
    tone: "blue",
    icon: FileText,
    target: "documents",
  },
  {
    title: "Flagged accounts require review",
    description: "Suspicious activity detected.",
    count: 3,
    tone: "red",
    icon: ShieldAlert,
    target: "fraud-risk",
  },
  {
    title: "Failed payments",
    description: "Requires manual intervention.",
    count: 2,
    tone: "red",
    icon: CircleDollarSign,
    target: "payments",
  },
  {
    title: "Integration problem",
    description: "OTP service experiencing issues.",
    count: 1,
    tone: "blue",
    icon: Cpu,
    target: "integrations",
  },
];

const listingStatus = [
  { label: "Published", value: "4,231", percent: "68.5%", tone: "green" as const },
  { label: "Pending", value: "82", percent: "1.3%", tone: "amber" as const },
  { label: "Draft", value: "144", percent: "2.3%", tone: "slate" as const },
  { label: "Rejected", value: "19", percent: "0.3%", tone: "red" as const },
  { label: "Sold", value: "384", percent: "6.2%", tone: "blue" as const },
  { label: "Expired", value: "72", percent: "1.2%", tone: "violet" as const },
];

const recentListings: readonly ListingRow[] = [
  {
    vehicle: "Toyota Prado 2022",
    id: "UAE-24-58271",
    seller: "Star Motors",
    price: "AED 98,000",
    location: "Dubai",
    status: "Pending",
    statusTone: "amber",
    views: "0",
    created: "5 min ago",
    action: "Review",
  },
  {
    vehicle: "Nissan Patrol 2021",
    id: "UAE-24-58270",
    seller: "ABC Motors",
    price: "AED 165,000",
    location: "Sharjah",
    status: "Published",
    statusTone: "green",
    views: "342",
    created: "12 min ago",
    action: "View",
  },
  {
    vehicle: "Lexus LX570 2020",
    id: "UAE-24-58269",
    seller: "Private Seller",
    price: "AED 210,000",
    location: "Dubai",
    status: "Flagged",
    statusTone: "red",
    views: "1,128",
    created: "18 min ago",
    action: "Review",
  },
  {
    vehicle: "Hyundai Tucson 2021",
    id: "UAE-24-58268",
    seller: "Best Cars FZC",
    price: "AED 62,000",
    location: "Ajman",
    status: "Draft",
    statusTone: "slate",
    views: "0",
    created: "32 min ago",
    action: "Edit",
  },
  {
    vehicle: "BMW 520i 2019",
    id: "UAE-24-58267",
    seller: "Luxury Motors",
    price: "AED 89,000",
    location: "Dubai",
    status: "Published",
    statusTone: "green",
    views: "856",
    created: "45 min ago",
    action: "View",
  },
];

const approvalQueue: readonly QueueRow[] = [
  { label: "Seller Accounts", count: 12, icon: Users, target: "seller-approvals" },
  { label: "Broker Accounts", count: 2, icon: Users, target: "broker-approvals" },
  { label: "Logistics Companies", count: 1, icon: PackageSearch, target: "companies" },
  { label: "Documents", count: 8, icon: FileCheck2, target: "documents" },
  { label: "Vehicle Listings", count: 14, icon: CarFront, target: "approval-listings" },
  { label: "Reactivation Requests", count: 3, icon: RefreshCcw, target: "reactivation-requests" },
];

const recentUsers: readonly UserRow[] = [
  { initials: "XY", name: "XYZ Motors", role: "Seller", status: "Pending", statusTone: "amber", joined: "3 min ago" },
  { initials: "AK", name: "Ahmed Karimov", role: "Broker", status: "Active", statusTone: "green", joined: "18 min ago" },
  { initials: "TA", name: "TransAsia Logistics", role: "Logistics", status: "Pending", statusTone: "amber", joined: "32 min ago" },
  { initials: "JD", name: "John Doe", role: "Customer", status: "Active", statusTone: "green", joined: "1 hr ago" },
  { initials: "CF", name: "CarHub FZC", role: "Seller", status: "Active", statusTone: "green", joined: "2 hr ago" },
];

const systemHealth: readonly HealthRow[] = [
  { label: "API", status: "Healthy", detail: "", tone: "green", icon: Cpu },
  { label: "Database", status: "Healthy", detail: "", tone: "green", icon: Cpu },
  { label: "Storage", status: "Healthy", detail: "", tone: "green", icon: Cpu },
  { label: "Queue", status: "Healthy", detail: "", tone: "green", icon: Cpu },
  { label: "Email / OTP", status: "Healthy", detail: "", tone: "green", icon: Cpu },
  { label: "Payments", status: "Healthy", detail: "", tone: "green", icon: Cpu },
];

const adminActivity: readonly ActivityRow[] = [
  { time: "17:41", title: "Admin approved seller #1288", detail: "by Admin Name", icon: Clock3 },
  { time: "17:38", title: "Admin changed featured listing fee AED 20 → AED 25", detail: "by Admin Name", icon: Clock3 },
  { time: "17:32", title: "Admin rejected vehicle listing #8817", detail: "by Admin Name", icon: Clock3 },
  { time: "17:20", title: "Admin added Toyota Crown category", detail: "by Admin Name", icon: Clock3 },
];

const securityRows: readonly SecurityRow[] = [
  { label: "Failed logins today", value: "7", tone: "red", icon: ShieldCheck },
  { label: "Flagged accounts", value: "3", tone: "amber", icon: ShieldCheck },
  { label: "Active admin sessions", value: "2", tone: "green", icon: ShieldCheck },
  { label: "Suspicious events", value: "1", tone: "red", icon: ShieldCheck },
];

const rangeOptions: readonly { value: DashboardRange; label: string }[] = [
  { value: "day", label: "7D" },
  { value: "month", label: "30D" },
  { value: "quarterly", label: "3M" },
  { value: "yearly", label: "1Y" },
];

const activityRanges: Record<DashboardRange, { labels: readonly string[]; listings: readonly number[]; leads: readonly number[] }> = {
  day: {
    labels: ["22 Apr", "25 Apr", "29 Apr", "2 May", "6 May", "9 May", "13 May", "16 May", "20 May"],
    listings: [600, 640, 760, 720, 820, 690, 750, 700, 760],
    leads: [300, 360, 390, 350, 410, 280, 330, 320, 380],
  },
  week: {
    labels: ["22 Apr", "25 Apr", "29 Apr", "2 May", "6 May", "9 May", "13 May", "16 May", "20 May"],
    listings: [620, 650, 780, 740, 830, 710, 760, 715, 785],
    leads: [320, 370, 400, 360, 420, 295, 340, 330, 390],
  },
  month: {
    labels: ["22 Apr", "25 Apr", "29 Apr", "2 May", "6 May", "9 May", "13 May", "16 May", "20 May"],
    listings: [590, 650, 700, 760, 790, 760, 660, 710, 735],
    leads: [310, 390, 410, 390, 300, 270, 320, 350, 450],
  },
  quarterly: {
    labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    listings: [540, 580, 620, 660, 730, 700, 760, 790, 820],
    leads: [250, 280, 330, 370, 410, 390, 430, 460, 500],
  },
  yearly: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
    listings: [380, 420, 480, 540, 620, 700, 760, 800, 840],
    leads: [160, 190, 220, 260, 320, 360, 410, 430, 460],
  },
};

function toneClasses(tone: "blue" | "amber" | "green" | "violet" | "red") {
  switch (tone) {
    case "blue":
      return { circle: "bg-[#e7efff] text-[#2563eb]", badge: "bg-[#eff6ff] text-[#2563eb]", ring: "ring-[#dbeafe]" };
    case "amber":
      return { circle: "bg-[#fff4e8] text-[#f97316]", badge: "bg-[#fff7ed] text-[#d97706]", ring: "ring-[#fde68a]" };
    case "green":
      return { circle: "bg-[#e8f8ee] text-[#16a34a]", badge: "bg-[#ecfdf5] text-[#16a34a]", ring: "ring-[#bbf7d0]" };
    case "violet":
      return { circle: "bg-[#f2ebff] text-[#8b5cf6]", badge: "bg-[#f5f3ff] text-[#7c3aed]", ring: "ring-[#ddd6fe]" };
    case "red":
      return { circle: "bg-[#feecec] text-[#dc2626]", badge: "bg-[#fef2f2] text-[#dc2626]", ring: "ring-[#fecaca]" };
  }
}

function statusToneClasses(tone: "green" | "amber" | "slate" | "red" | "blue" | "violet") {
  switch (tone) {
    case "green":
      return "bg-[#ecfdf5] text-[#15803d] border-[#bbf7d0]";
    case "amber":
      return "bg-[#fff7ed] text-[#c2410c] border-[#fed7aa]";
    case "red":
      return "bg-[#fef2f2] text-[#dc2626] border-[#fecaca]";
    case "blue":
      return "bg-[#eff6ff] text-[#2563eb] border-[#bfdbfe]";
    case "violet":
      return "bg-[#f5f3ff] text-[#7c3aed] border-[#ddd6fe]";
    case "slate":
    default:
      return "bg-[#f8fafc] text-[#475569] border-[#e2e8f0]";
  }
}

function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={`rounded-xl border border-[#203041] bg-[#0b1723] shadow-[0_8px_24px_rgba(0,0,0,0.22)] ${className}`.trim()}>{children}</section>;
}

function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[0.92rem] font-semibold text-[#f3f7ff]">{title}</h2>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

function Pill({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "amber" | "green" | "red" | "slate" }) {
  const className =
    tone === "blue"
      ? "bg-[rgba(47,128,255,0.14)] text-[#7eb0ff] border-[#2f80ff]/25"
      : tone === "amber"
        ? "bg-[rgba(245,185,66,0.14)] text-[#ffd16c] border-[#f5b942]/25"
        : tone === "green"
          ? "bg-[rgba(89,212,111,0.14)] text-[#88e596] border-[#59d46f]/25"
          : tone === "red"
            ? "bg-[rgba(239,83,80,0.14)] text-[#ff8a88] border-[#ef5350]/25"
            : "bg-[rgba(168,179,194,0.1)] text-[#b8c3d0] border-[#203041]";

  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${className}`}>{children}</span>;
}

function MetricButton({
  metric,
  onClick,
}: {
  metric: DashboardMetric;
  onClick: () => void;
}) {
  const Icon = metric.icon;
  const tones = toneClasses(metric.tone);
  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-xl border border-[#203041] bg-[#101c29] p-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition hover:-translate-y-[1px] hover:border-[#35506c] hover:shadow-[0_10px_26px_rgba(0,0,0,0.3)]"
    >
      <div className="flex items-center gap-4">
        <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${tones.circle}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[0.8rem] text-[#f3f7ff]">{metric.title}</p>
          <div className="mt-1 flex items-center gap-3">
            <strong className="text-[1.45rem] font-semibold tracking-[-0.03em] text-[#f3f7ff]">{metric.value}</strong>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.72rem] font-medium ${tones.badge}`}>
              <ArrowUpRight className="h-3 w-3" />
              {metric.delta}
            </span>
          </div>
          <p className="mt-1 text-[0.78rem] text-[#8fa0b7]">{metric.helper}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-[#748195] transition group-hover:text-[#dce6f2]" />
      </div>
    </button>
  );
}

function SecondaryStat({ item }: { item: (typeof secondaryStats)[number] }) {
  const Icon = item.icon;
  return (
    <div className="flex items-center justify-center gap-3 px-4 py-4">
      <div className={`grid h-8 w-8 place-items-center rounded-full ${toneClasses(item.tone).circle}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 text-center">
      <p className="text-[0.78rem] text-[#c7d3e5]">{item.label}</p>
    </div>
      <strong className="text-[0.95rem] font-semibold text-[#f3f7ff]">{item.value}</strong>
    </div>
  );
}

function TimelineDot({ tone, icon: Icon }: { tone: "red" | "amber" | "blue"; icon: typeof AlertTriangle }) {
  return (
    <div className={`grid h-8 w-8 place-items-center rounded-full border ${tone === "red" ? "border-[#fecaca] bg-[#fef2f2] text-[#dc2626]" : tone === "amber" ? "border-[#fed7aa] bg-[#fff7ed] text-[#c2410c]" : "border-[#bfdbfe] bg-[#eff6ff] text-[#2563eb]"}`}>
      <Icon className="h-4 w-4" />
    </div>
  );
}

function MiniActivityChart({ labels, listings, leads }: { labels: readonly string[]; listings: readonly number[]; leads: readonly number[] }) {
  const max = Math.max(...listings, ...leads, 1);
  const linePoints = (values: readonly number[]) =>
    values
      .map((value, index) => {
        const x = (index / Math.max(values.length - 1, 1)) * 100;
        const y = 100 - (value / max) * 76 - 10;
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <div className="rounded-xl border border-[#203041] bg-[#081522] p-3">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-[0.75rem] text-[#8fa0b7]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
          New Listings
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
          Leads
        </span>
      </div>
      <svg viewBox="0 0 100 100" className="h-[230px] w-full" preserveAspectRatio="none" aria-hidden="true">
        {[0, 20, 40, 60, 80, 100].map((line) => (
          <line key={line} x1="0" x2="100" y1={line} y2={line} stroke="#203041" strokeDasharray="3 4" />
        ))}
        <polyline points={`0,100 ${linePoints(listings)} 100,100`} fill="rgba(37,99,235,0.08)" stroke="none" />
        <polyline points={linePoints(listings)} fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={linePoints(leads)} fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="mt-2 flex justify-between gap-2 overflow-hidden text-[0.68rem] text-[#8fa0b7]">
        {labels.map((label) => (
          <span key={label} className="truncate">
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ tone, children }: { tone: "green" | "amber" | "slate" | "red" | "blue" | "violet"; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[0.7rem] font-medium ${statusToneClasses(tone)}`}>{children}</span>;
}

function LoadingBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`.trim()} />;
}

export function AdminDashboardOverview({
  activeDashboardRange,
  setActiveDashboardRange,
  isLoadingDashboard,
  setActiveSidebarSection,
  setToastMessage,
}: AdminDashboardOverviewProps) {
  const rangeData = activityRanges[activeDashboardRange] ?? activityRanges.month;
  const chartControlLabel = rangeOptions.find((item) => item.value === activeDashboardRange)?.label ?? "30D";

  const selectSection = (section: string, message: string) => {
    setActiveSidebarSection(section);
    setToastMessage(message);
  };

  return (
    <div className="min-w-0 px-4 py-4 text-[#f3f7ff] lg:px-6">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-4">
        <section className="flex flex-col gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-[1.35rem] font-semibold tracking-[-0.03em] text-[#111827]">Dashboard</h1>
            <p className="mt-1 text-[0.85rem] text-[#64748b]">Marketplace overview and operations</p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-[0.8rem] font-medium text-[#111827] shadow-sm transition hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
              onClick={() => setToastMessage("Last 30 days selected.")}
            >
              <CalendarDays className="h-4 w-4 text-[#64748b]" />
              <span>Last 30 days</span>
              <ChevronDown className="h-4 w-4 text-[#94a3b8]" />
            </button>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-lg border border-[#E5E7EB] bg-white text-[#475569] shadow-sm transition hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
              onClick={() => setToastMessage("Dashboard refreshed.")}
              aria-label="Refresh dashboard"
            >
              <RefreshCcw className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {isLoadingDashboard
            ? Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center gap-4">
                    <LoadingBlock className="h-14 w-14 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <LoadingBlock className="h-3 w-28" />
                      <LoadingBlock className="mt-2 h-6 w-20" />
                      <LoadingBlock className="mt-2 h-3 w-24" />
                    </div>
                  </div>
                </Card>
              ))
            : metricCardData.map((metric) => (
                <MetricButton
                  key={metric.title}
                  metric={metric}
                  onClick={() => selectSection(metric.target, metric.toast)}
                />
              ))}
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
          <div className="grid divide-x divide-[#E5E7EB] lg:grid-cols-4">
            {secondaryStats.map((item) => (
              <SecondaryStat key={item.label} item={item} />
            ))}
          </div>
        </section>

        <section className="grid gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.25fr)_290px]">
          <Card className="p-4">
            <CardHeader title="Requires Attention" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening all attention items.")}>View all</button>} />
            <div className="mt-3 grid gap-2">
              {isLoadingDashboard
                ? Array.from({ length: 6 }).map((_, index) => <LoadingBlock key={index} className="h-14" />)
                : attentionItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => selectSection(item.target, item.title)}
                        className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] px-3 py-3 text-left transition hover:border-[#dbe3ee] hover:bg-[#f8fafc]"
                      >
                        <TimelineDot tone={item.tone} icon={Icon} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-[0.8rem] font-medium text-[#111827]">{item.title}</p>
                              <p className="mt-1 text-[0.72rem] text-[#64748b]">{item.description}</p>
                            </div>
                            <span className="rounded-full bg-[#fff7ed] px-2 py-0.5 text-[0.75rem] font-semibold text-[#c2410c]">{item.count}</span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[0.75rem] font-medium text-[#2563eb]">
                          Review
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })}
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <CardHeader title="Marketplace Activity" />
              <div className="flex items-center gap-1 rounded-full bg-[#f8fafc] p-1 text-[0.76rem] font-medium text-[#64748b]">
                {rangeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setActiveDashboardRange(option.value)}
                    className={`rounded-full px-2.5 py-1 transition ${
                      option.value === activeDashboardRange ? "bg-white text-[#2563eb] shadow-sm ring-1 ring-[#bfdbfe]" : "hover:text-[#111827]"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <button type="button" className="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1.5 text-[0.75rem] font-medium text-[#2563eb]">
                Listings vs Leads
              </button>
              <button type="button" className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[0.75rem] font-medium text-[#64748b]">
                Users
              </button>
              <button type="button" className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[0.75rem] font-medium text-[#64748b]">
                Sales
              </button>
            </div>

            <div className="mt-3">
              {isLoadingDashboard ? (
                <LoadingBlock className="h-[290px] w-full rounded-xl" />
              ) : (
                <MiniActivityChart labels={rangeData.labels} listings={rangeData.listings} leads={rangeData.leads} />
              )}
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Listing Status" action={<span className="text-[0.72rem] font-medium text-[#64748b]">{chartControlLabel}</span>} />
            <div className="mt-4 grid gap-3">
              {listingStatus.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-1 text-left transition hover:bg-[#f8fafc]"
                  onClick={() => selectSection("listings", `${item.label} listings`)}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.tone === "green" ? "bg-[#16a34a]" : item.tone === "amber" ? "bg-[#f97316]" : item.tone === "red" ? "bg-[#ef4444]" : item.tone === "blue" ? "bg-[#2563eb]" : item.tone === "violet" ? "bg-[#8b5cf6]" : "bg-[#94a3b8]"}`} />
                    <span className="text-[0.8rem] text-[#334155]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <span className="text-[0.8rem] font-medium text-[#111827]">{item.value}</span>
                    <span className="min-w-[42px] text-[0.75rem] text-[#64748b]">{item.percent}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 border-t border-[#E5E7EB] pt-3">
              <button type="button" className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-[#2563eb]" onClick={() => selectSection("listings", "Opening all listings.")}>
                View all listings
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        </section>

        <section className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_310px_310px]">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 pt-4">
              <CardHeader title="Recent Listings" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening all listings.")}>View all</button>} />
            </div>
            <div className="mt-3 overflow-x-auto">
              {isLoadingDashboard ? (
                <div className="space-y-2 px-4 pb-4">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <LoadingBlock key={index} className="h-14 w-full" />
                  ))}
                </div>
              ) : (
                <table className="min-w-full border-separate border-spacing-0">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-left text-[0.68rem] uppercase tracking-[0.14em] text-[#64748b]">
                      <th className="px-4 py-3 font-medium">Vehicle</th>
                      <th className="px-4 py-3 font-medium">Seller</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Location</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Views</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                      <th className="px-4 py-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentListings.map((listing) => (
                      <tr key={listing.id} className="border-b border-[#F1F5F9] last:border-b-0 hover:bg-[#f8fafc]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="grid h-12 w-16 place-items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-gradient-to-br from-[#f8fafc] to-[#e2e8f0] text-[#94a3b8]">
                              <CarFront className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[0.8rem] font-medium text-[#111827]">{listing.vehicle}</p>
                              <p className="text-[0.72rem] text-[#64748b]">ID: {listing.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[0.8rem] text-[#334155]">{listing.seller}</td>
                        <td className="px-4 py-3 text-[0.8rem] font-medium text-[#111827]">{listing.price}</td>
                        <td className="px-4 py-3 text-[0.8rem] text-[#334155]">{listing.location}</td>
                        <td className="px-4 py-3">
                          <StatusBadge tone={listing.statusTone}>{listing.status}</StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-[0.8rem] text-[#334155]">{listing.views}</td>
                        <td className="px-4 py-3 text-[0.8rem] text-[#334155]">{listing.created}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-1.5 text-[0.74rem] font-medium text-[#2563eb] transition hover:bg-[#dbeafe]"
                            onClick={() => selectSection("approval-listings", `${listing.action} ${listing.vehicle}`)}
                          >
                            {listing.action}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Approval Queue" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening approvals.")}>View all</button>} />
            <div className="mt-4 grid gap-2">
              {approvalQueue.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => selectSection(item.target, item.label)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] px-3 py-3 text-left transition hover:border-[#dbe3ee] hover:bg-[#f8fafc]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-[#eff6ff] text-[#2563eb]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="truncate text-[0.8rem] text-[#334155]">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#111827]">
                      <span className="text-[0.8rem] font-medium">{item.count}</span>
                      <ArrowRight className="h-4 w-4 text-[#cbd5e1]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Recent Users" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening all users.")}>View all</button>} />
            <div className="mt-4 grid gap-3">
              {recentUsers.map((user) => (
                <button
                  key={user.name}
                  type="button"
                  className="flex items-center gap-3 rounded-xl px-2 py-1 text-left transition hover:bg-[#f8fafc]"
                  onClick={() => selectSection("all-users", user.name)}
                >
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#e2e8f0] text-[0.74rem] font-semibold text-[#334155]">{user.initials}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-[0.8rem] font-medium text-[#111827]">{user.name}</p>
                      <Pill tone={user.statusTone === "green" ? "green" : "amber"}>{user.status}</Pill>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-3 text-[0.72rem] text-[#64748b]">
                      <span>{user.role}</span>
                      <span>{user.joined}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </section>

        <section className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.95fr)]">
          <Card className="p-4">
            <CardHeader title="System Health" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening system status.")}>View system status</button>} />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {systemHealth.map((item) => {
                return (
                  <div key={item.label} className="rounded-xl border border-[#E5E7EB] p-3 text-center">
                    <div className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-[#ecfdf5] text-[#16a34a]">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <p className="mt-2 text-[0.75rem] text-[#334155]">{item.label}</p>
                    <p className="mt-1 text-[0.72rem] font-medium text-[#16a34a]">{item.status}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Admin Activity" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening activity log.")}>View all</button>} />
            <div className="mt-4 space-y-4">
              {adminActivity.map((item, index) => (
                <div key={`${item.time}-${item.title}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="grid h-3 w-3 rounded-full bg-[#2563eb]" />
                    {index < adminActivity.length - 1 ? <span className="mt-1 h-full w-px flex-1 bg-[#e5e7eb]" /> : null}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.75rem] font-semibold text-[#111827]">{item.time}</p>
                    <p className="mt-1 text-[0.8rem] text-[#334155]">{item.title}</p>
                    <p className="mt-1 text-[0.72rem] text-[#64748b]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Security Overview" action={<button type="button" className="text-[0.8rem] font-medium text-[#2563eb]" onClick={() => setToastMessage("Opening security center.")}>Open security center</button>} />
            <div className="mt-4 grid gap-3">
              {securityRows.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.tone === "red" ? "bg-[#ef4444]" : item.tone === "amber" ? "bg-[#f59e0b]" : item.tone === "green" ? "bg-[#16a34a]" : "bg-[#2563eb]"}`} />
                    <span className="text-[0.8rem] text-[#334155]">{item.label}</span>
                  </div>
                  <strong className="text-[0.85rem] text-[#111827]">{item.value}</strong>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
