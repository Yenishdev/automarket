import type { ReactNode } from "react";
import type { DashboardDetail, DashboardRange } from "./adminDashboardTypes";

type IconProps = {
  className?: string;
};

export const DASHBOARD_RANGES = {
  day: { label: "Day", trend: [18, 22, 21, 26, 24, 29, 31, 28], split: [42, 28, 18, 12] },
  week: { label: "Week", trend: [20, 26, 25, 29, 33, 36, 34, 38], split: [44, 25, 19, 12] },
  month: { label: "Month", trend: [28, 31, 30, 35, 39, 43, 41, 46, 48, 52], split: [47, 24, 17, 12] },
  quarterly: { label: "Quarterly", trend: [34, 38, 41, 45, 49, 53, 57, 61], split: [51, 23, 15, 11] },
  yearly: { label: "Yearly", trend: [40, 43, 47, 50, 54, 58, 62, 66], split: [55, 21, 14, 10] },
} as const satisfies Record<DashboardRange, { label: string; trend: readonly number[]; split: readonly number[] }>;

export const OVERVIEW_STATS: ReadonlyArray<{
  label: string;
  value: string;
  delta: string;
  lines: readonly string[];
}> = [
  { label: "Sellers", value: "128", delta: "+12%", lines: ["Approved accounts", "Pending updates"] },
  { label: "Brokers", value: "24", delta: "+3%", lines: ["Active operators", "Assigned today"] },
  { label: "Vehicles", value: "842", delta: "+9%", lines: ["Live listings", "New this week"] },
  { label: "Pending", value: "18", delta: "-4%", lines: ["Waiting review", "Needs action"] },
];

export const PERIOD_METRICS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "Revenue", value: "AED 1.28M" },
  { label: "Approvals", value: "94" },
  { label: "Live", value: "317" },
  { label: "Closed", value: "61" },
];

export const MIX_LABELS = [
  ["Sellers", "#00E5BE"],
  ["Brokers", "#818CF8"],
  ["Vehicles", "#f7bb54"],
  ["Pending", "#ec4899"],
] as const;

export function IconChevronLeft({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="m14.5 6.5-6 5.5 6 5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function IconChevronRight({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="m9.5 6.5 6 5.5-6 5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function IconX({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function IconGrid({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M5 5h5v5H5V5Zm9 0h5v5h-5V5ZM5 14h5v5H5v-5Zm9 0h5v5h-5v-5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function IconBell({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 4.3a4.8 4.8 0 0 0-4.8 4.8v2l-1.4 2.7v.9h12.4v-.9L16.8 11v-2a4.8 4.8 0 0 0-4.8-4.7Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M10.1 17.3a1.9 1.9 0 0 0 3.8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function IconZap({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M13.3 2.9 5.6 13.1h5.1L9.7 21l8.7-11.1h-5.3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function IconActivity({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 12h3l2-5 3 10 2-5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function MiniLineChart({ values, className }: { values: readonly number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const step = values.length > 1 ? 100 / (values.length - 1) : 100;
  const points = values.map((value, index) => `${index * step},${100 - (value / max) * 74 - 13}`).join(" ");

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mini-line-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(47, 128, 255, 0.22)" />
          <stop offset="100%" stopColor="rgba(47, 128, 255, 0)" />
        </linearGradient>
      </defs>
      <polyline points={`0,100 ${points} 100,100`} fill="url(#mini-line-fill)" stroke="none" />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MiniBarChart({ values, className }: { values: readonly number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const gap = 10;
  const width = 100;
  const barWidth = (width - gap * (values.length - 1)) / values.length;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" preserveAspectRatio="none">
      {values.map((value, index) => {
        const barHeight = (value / max) * 70 + 8;
        const x = index * (barWidth + gap);
        const color = index === 0 ? "#2f80ff" : index === 1 ? "#5ed7c8" : index === 2 ? "#f7bb54" : "#ec4899";

        return <rect key={index} x={x} y={100 - barHeight} width={barWidth} height={barHeight} rx="4" fill={color} opacity={0.9} />;
      })}
    </svg>
  );
}

export function ShellSurface({
  title,
  right,
  children,
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[10px] border border-[#203041] bg-[#0b1724]/95 p-3 shadow-[0_12px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#748195]">{title}</p>
        {right}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  delta,
  onClick,
}: {
  label: string;
  value: string;
  delta: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-[#203041] bg-[#101c29] px-2.5 py-2 text-left transition hover:border-[#30445b] hover:bg-[#172433]"
    >
      <p className="text-[10px] uppercase tracking-[0.14em] text-[#748195]">{label}</p>
      <div className="mt-1.5 flex items-end justify-between gap-2">
        <span className="text-[18px] font-semibold leading-none text-[#f3f7ff]">{value}</span>
        <span className="rounded-full border border-[#203041] bg-[#081522] px-1.5 py-0.5 text-[9px] text-[#8fa0b7]">{delta}</span>
      </div>
    </button>
  );
}

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#203041] bg-[#101c29] px-2.5 py-2">
      <p className="text-[10px] uppercase tracking-[0.14em] text-[#748195]">{label}</p>
      <p className="mt-1 text-[13px] font-semibold text-[#f3f7ff]">{value}</p>
    </div>
  );
}

export function RangeTabs({
  value,
  onChange,
}: {
  value: DashboardRange;
  onChange: (next: DashboardRange) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#203041] bg-[#081522] p-1">
      {(Object.keys(DASHBOARD_RANGES) as readonly DashboardRange[]).map((range) => (
        <button
          key={range}
          type="button"
          onClick={() => onChange(range)}
          className={`rounded-full px-2 py-1 text-[10px] font-semibold transition ${
            value === range ? "bg-[#2f80ff]/14 text-[#79adff]" : "text-[#8fa0b7] hover:text-[#f3f7ff]"
          }`}
        >
          {DASHBOARD_RANGES[range].label}
        </button>
      ))}
    </div>
  );
}

export function DetailModal({
  detail,
  onClose,
}: {
  detail: DashboardDetail | null;
  onClose: () => void;
}) {
  if (!detail) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/65 px-4 py-4 sm:items-center backdrop-blur-[1px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={detail.title}
        className="w-full max-w-[1080px] max-h-[calc(100dvh-32px)] overflow-auto rounded-[18px] border border-[#203041] bg-[#0b1724] p-3 shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:p-4 xl:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-3 xl:flex-row xl:gap-4">
          <div className="flex min-w-0 flex-col gap-3 xl:w-[320px] xl:shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#748195]">Detail</p>
                <h3 className="mt-1 text-[12px] font-semibold text-[#f3f7ff]">{detail.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#203041] bg-[#101c29] text-[#8fa0b7] hover:text-[#f3f7ff]"
                aria-label="Close detail"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="rounded-lg border border-[#203041] bg-[#101c29] px-2.5 py-2">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#748195]">Value</p>
              <div className="mt-1 flex items-end justify-between gap-3">
                <span className="text-[18px] font-semibold leading-none text-[#f3f7ff]">{detail.value}</span>
                <span className="rounded-full border border-[#2f80ff]/15 bg-[#2f80ff]/10 px-2 py-0.5 text-[10px] font-semibold text-[#79adff]">
                  {detail.delta}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-2 xl:flex-1 xl:auto-rows-min xl:grid-cols-2 xl:content-start">
            {detail.lines.map((line) => (
              <div key={line} className="flex items-center gap-2 rounded-md border border-[#203041] bg-[#081522] px-2 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2f80ff]" />
                <span className="text-[10px] text-[#d7dfec]">{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
