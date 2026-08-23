import type { ComponentType, ReactNode } from "react";
import { MoreVertical } from "lucide-react";
import type { BadgeTone } from "./sellerDashboardTypes";

export function Badge({ children, tone = "slate" }: { children: string; tone?: BadgeTone }) {
  const toneClasses: Record<BadgeTone, string> = {
    blue: "bg-[rgba(47,128,255,0.14)] text-[#7eb0ff]",
    green: "bg-[rgba(89,212,111,0.14)] text-[#88e596]",
    yellow: "bg-[rgba(245,185,66,0.14)] text-[#ffd16c]",
    orange: "bg-[rgba(255,159,50,0.14)] text-[#ffb561]",
    purple: "bg-[rgba(139,92,246,0.14)] text-[#b79aff]",
    cyan: "bg-[rgba(37,185,215,0.14)] text-[#69d8ea]",
    red: "bg-[rgba(239,83,80,0.14)] text-[#ff8a88]",
    slate: "bg-[rgba(168,179,194,0.1)] text-[#b8c3d0]",
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${toneClasses[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`w-full min-w-0 rounded-[8px] border border-[#203041] bg-[#101c29] p-[14px] shadow-[0_10px_24px_rgba(0,0,0,0.16)] ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="m-0 text-[16px] leading-tight tracking-[-0.02em] text-[#f3f7ff]">{title}</h3>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  tone = "blue",
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  trend: string;
  tone?: BadgeTone;
}) {
  return (
    <Card className="grid h-auto min-h-[92px] grid-cols-[44px_minmax(0,1fr)_18px] items-center gap-2.5 overflow-hidden rounded-[8px] p-[14px]">
      <div
        className={`grid h-[44px] w-[44px] place-items-center rounded-[8px] text-[#f1f5f9] ${
          tone === "blue"
            ? "bg-[rgba(47,128,255,0.18)]"
            : tone === "green"
              ? "bg-[rgba(89,212,111,0.18)]"
              : tone === "yellow"
                ? "bg-[rgba(245,185,66,0.18)]"
                : tone === "orange"
                  ? "bg-[rgba(255,159,50,0.18)]"
                  : tone === "purple"
                    ? "bg-[rgba(139,92,246,0.18)]"
                    : tone === "cyan"
                      ? "bg-[rgba(37,185,215,0.18)]"
                      : tone === "red"
                        ? "bg-[rgba(239,83,80,0.18)]"
                        : "bg-[rgba(168,179,194,0.18)]"
        }`}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div className="min-w-0">
        <span className="block text-[11px] leading-[1.15] text-[var(--muted)]">{label}</span>
        <strong className="mt-1 block text-[19px] leading-none tracking-[-0.02em] text-[#f3f7ff]">{value}</strong>
        <span className="mt-0.5 block text-[9px] text-[#9fb0ce]">{trend}</span>
      </div>
      <button
        type="button"
        className="grid h-[18px] w-[18px] place-items-center text-[#9fb0ce] transition hover:text-[#f3f7ff]"
        aria-label={`${label} actions`}
      >
        <MoreVertical className="h-[18px] w-[18px]" />
      </button>
    </Card>
  );
}
