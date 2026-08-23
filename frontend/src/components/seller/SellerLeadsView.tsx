import { useDeferredValue, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, CarFront, ChevronLeft, ChevronRight, Globe2, Mail, MessageSquare, Phone, Search, UserRoundCheck, Users } from "lucide-react";
import { Card } from "./SellerDashboardPrimitives";
import { fetchSellerLeads, updateSellerLeadStatus } from "./sellerLeadsApi";
import type { SellerLead, SellerLeadsResponse, SellerLeadSort, SellerLeadStatus } from "./sellerLeadsTypes";
import { formatCurrency, formatDateShort, formatVehicleName } from "./sellerDashboardUtils";

const leadStatuses: Array<{ value: SellerLeadStatus; label: string }> = [
  { value: "new", label: "New" }, { value: "contacted", label: "Contacted" }, { value: "qualified", label: "Qualified" },
  { value: "converted", label: "Converted" }, { value: "closed", label: "Closed" }, { value: "lost", label: "Lost" },
];
const emptyResponse: SellerLeadsResponse = {
  data: [], meta: { current_page: 1, last_page: 1, per_page: 24, total: 0 },
  status_counts: { all: 0, new: 0, contacted: 0, qualified: 0, converted: 0, closed: 0, lost: 0 },
  vehicle_summary: [], country_summary: [],
};
const statusClasses: Record<SellerLeadStatus, string> = {
  new: "border-[#2f80ff]/30 bg-[#2f80ff]/12 text-[#79adff]", contacted: "border-[#25b9d7]/30 bg-[#25b9d7]/12 text-[#63d0e6]",
  qualified: "border-[#8b5cf6]/30 bg-[#8b5cf6]/12 text-[#b7a0ff]", converted: "border-[#59d46f]/30 bg-[#59d46f]/12 text-[#76e489]",
  closed: "border-[#748195]/30 bg-[#748195]/12 text-[#a8b3c2]", lost: "border-[#ef5350]/30 bg-[#ef5350]/12 text-[#ff8f8f]",
};

function buyerName(lead: SellerLead) { return lead.customer?.name?.trim() || lead.customer_name?.trim() || "Interested buyer"; }
function buyerEmail(lead: SellerLead) { return lead.customer?.email?.trim() || lead.customer_email?.trim() || ""; }
function buyerPhone(lead: SellerLead) { return lead.customer?.phone?.trim() || lead.customer_phone?.trim() || ""; }
function buyerCountry(lead: SellerLead) { return lead.customer_country?.trim() || "Unknown"; }
function sourceLabel(source?: string | null) { return source === "interested_button" ? "Interested button" : source?.replace(/_/g, " ") || "Vehicle inquiry"; }

function SortHeading({ label, column, sort, direction, onSort }: { label: string; column: SellerLeadSort; sort: SellerLeadSort; direction: "asc" | "desc"; onSort: (column: SellerLeadSort) => void }) {
  const Icon = sort !== column ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  return <button type="button" onClick={() => onSort(column)} className={`inline-flex items-center gap-1.5 font-bold transition hover:text-white ${sort === column ? "text-[#66a3ff]" : "text-[#748195]"}`}>{label}<Icon className="h-3 w-3" /></button>;
}

function LeadStatusSelect({ lead, updatingId, onChange }: { lead: SellerLead; updatingId: number | null; onChange: (leadId: number, status: SellerLeadStatus) => void }) {
  return <select value={lead.status} disabled={updatingId === lead.id} onChange={(event) => onChange(lead.id, event.target.value as SellerLeadStatus)} className={`h-8 rounded-lg border px-2 text-[0.64rem] font-bold outline-none disabled:opacity-50 ${statusClasses[lead.status]}`}>{leadStatuses.map((item) => <option key={item.value} value={item.value} className="bg-[#0b1723] text-white">{item.label}</option>)}</select>;
}

function LeadMobileCard({ lead, updatingId, onStatusChange }: { lead: SellerLead; updatingId: number | null; onStatusChange: (leadId: number, status: SellerLeadStatus) => void }) {
  return <article className="rounded-xl border border-[#203041] bg-[#101c29] p-3.5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><strong className="block truncate text-[0.84rem] text-white">{buyerName(lead)}</strong><span className="mt-0.5 block truncate text-[0.66rem] text-[#748195]">{formatVehicleName(lead.vehicle ?? undefined)} · {lead.vehicle?.inquiries_count ?? 0} leads</span><span className="mt-1 inline-flex items-center gap-1 text-[0.62rem] text-[#63d0e6]"><Globe2 className="h-3 w-3" />{buyerCountry(lead)}</span></div><LeadStatusSelect lead={lead} updatingId={updatingId} onChange={onStatusChange} /></div><p className="mt-3 line-clamp-2 text-[0.68rem] leading-5 text-[#9aa8ba]">{lead.message || "Interested in this vehicle."}</p><div className="mt-3 flex items-center gap-2 border-t border-white/[0.07] pt-3">{buyerPhone(lead) ? <a href={`tel:${buyerPhone(lead)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/[0.05] px-2.5 text-[0.65rem] text-[#dce6f2]"><Phone className="h-3.5 w-3.5" />Call</a> : null}{buyerEmail(lead) ? <a href={`mailto:${buyerEmail(lead)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/[0.05] px-2.5 text-[0.65rem] text-[#dce6f2]"><Mail className="h-3.5 w-3.5" />Email</a> : null}<span className="ml-auto text-[0.62rem] text-[#5f7187]">{formatDateShort(lead.created_at)}</span></div></article>;
}

function LeadsTable({ leads, sort, direction, updatingId, onSort, onStatusChange }: { leads: SellerLead[]; sort: SellerLeadSort; direction: "asc" | "desc"; updatingId: number | null; onSort: (column: SellerLeadSort) => void; onStatusChange: (leadId: number, status: SellerLeadStatus) => void }) {
  return <Card className="hidden min-w-0 overflow-hidden md:block"><div className="overflow-x-auto"><table className="w-full min-w-[1080px] border-collapse text-left"><thead className="bg-[#0d1824]"><tr className="text-[0.62rem] uppercase tracking-[0.11em]"><th className="px-4 py-3"><SortHeading label="Buyer" column="customer_name" sort={sort} direction={direction} onSort={onSort} /></th><th className="px-3 py-3 font-bold text-[#748195]">Vehicle</th><th className="px-3 py-3 font-bold text-[#748195]">Car Leads</th><th className="px-3 py-3 font-bold text-[#748195]">Country</th><th className="px-3 py-3 font-bold text-[#748195]">Contact</th><th className="px-3 py-3"><SortHeading label="Source" column="source" sort={sort} direction={direction} onSort={onSort} /></th><th className="px-3 py-3"><SortHeading label="Status" column="status" sort={sort} direction={direction} onSort={onSort} /></th><th className="px-3 py-3"><SortHeading label="Received" column="created_at" sort={sort} direction={direction} onSort={onSort} /></th></tr></thead><tbody className="divide-y divide-white/[0.06]">{leads.map((lead) => <tr key={lead.id} className="hover:bg-white/[0.025]"><td className="px-4 py-3"><strong className="block text-[0.75rem] text-white">{buyerName(lead)}</strong><span className="mt-0.5 block max-w-[180px] truncate text-[0.63rem] text-[#748195]">{lead.message || "Interested buyer"}</span></td><td className="px-3 py-3"><strong className="block max-w-[190px] truncate text-[0.72rem] text-[#e8eef7]">{formatVehicleName(lead.vehicle ?? undefined)}</strong><span className="text-[0.62rem] text-[#748195]">{lead.vehicle?.stock_number ? `#${lead.vehicle.stock_number} · ` : ""}{formatCurrency(lead.vehicle?.price, lead.vehicle?.currency)}</span></td><td className="px-3 py-3"><strong className="text-[0.76rem] text-[#66a3ff]">{lead.vehicle?.inquiries_count ?? 0}</strong></td><td className="px-3 py-3"><span className="inline-flex items-center gap-1.5 text-[0.67rem] text-[#a8b3c2]"><Globe2 className="h-3.5 w-3.5 text-[#25b9d7]" />{buyerCountry(lead)}</span></td><td className="px-3 py-3 text-[0.66rem]"><span className="block text-[#a8b3c2]">{buyerPhone(lead) || "No phone"}</span><span className="mt-0.5 block text-[#748195]">{buyerEmail(lead) || "No email"}</span></td><td className="px-3 py-3 text-[0.67rem] capitalize text-[#8e9bad]">{sourceLabel(lead.source)}</td><td className="px-3 py-3"><LeadStatusSelect lead={lead} updatingId={updatingId} onChange={onStatusChange} /></td><td className="px-3 py-3 text-[0.66rem] text-[#8e9bad]">{formatDateShort(lead.created_at)}</td></tr>)}</tbody></table></div></Card>;
}

export function SellerLeadsView({ apiToken }: { apiToken: string }) {
  const [response, setResponse] = useState(emptyResponse);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [searchQuery, setSearchQuery] = useState("");
  const [status, setStatus] = useState<"all" | SellerLeadStatus>("all");
  const [sort, setSort] = useState<SellerLeadSort>("created_at");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { const timeout = window.setTimeout(() => setSearchQuery(deferredSearch), 250); return () => window.clearTimeout(timeout); }, [deferredSearch]);
  useEffect(() => setPage(1), [searchQuery, status]);
  useEffect(() => {
    const controller = new AbortController(); setIsLoading(true); setError("");
    fetchSellerLeads(apiToken, { search: searchQuery, status, sort, direction, page }, controller.signal)
      .then(setResponse).catch((requestError: unknown) => { if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Unable to load leads."); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [apiToken, direction, page, refreshKey, searchQuery, sort, status]);

  useEffect(() => {
    const refresh = () => setRefreshKey((current) => current + 1);
    const interval = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const handleSort = (column: SellerLeadSort) => { if (sort === column) setDirection((current) => current === "asc" ? "desc" : "asc"); else { setSort(column); setDirection(column === "customer_name" ? "asc" : "desc"); } setPage(1); };
  const handleStatusChange = async (leadId: number, nextStatus: SellerLeadStatus) => {
    setUpdatingId(leadId); setError("");
    try { await updateSellerLeadStatus(apiToken, leadId, nextStatus); setRefreshKey((current) => current + 1); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : "Unable to update lead status."); }
    finally { setUpdatingId(null); }
  };
  const summary = [
    { label: "Total leads", value: response.status_counts.all, icon: Users, color: "text-[#66a3ff]", background: "bg-[#2f80ff]/15" },
    { label: "New", value: response.status_counts.new, icon: MessageSquare, color: "text-[#63d0e6]", background: "bg-[#25b9d7]/15" },
    { label: "Qualified", value: response.status_counts.qualified, icon: UserRoundCheck, color: "text-[#b7a0ff]", background: "bg-[#8b5cf6]/15" },
    { label: "Converted", value: response.status_counts.converted, icon: UserRoundCheck, color: "text-[#76e489]", background: "bg-[#59d46f]/15" },
  ];

  return <section className="grid min-w-0 gap-3">
    <Card className="p-3.5 sm:p-4"><p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#2f80ff]">Buyer interest</p><h1 className="mt-1 text-lg font-extrabold text-white">Leads / Inquiries</h1><p className="mt-0.5 text-[0.72rem] text-[#748195]">A lead is created when a buyer clicks Interested on one of your vehicles.</p></Card>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{summary.map((item) => <Card key={item.label} className="flex items-center gap-3 p-3"><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${item.background}`}><item.icon className={`h-4 w-4 ${item.color}`} /></div><div><span className="text-[0.62rem] text-[#748195]">{item.label}</span><strong className="block text-base font-black text-white">{item.value}</strong></div></Card>)}</div>
    <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
      <Card className="min-w-0 p-3.5"><div className="mb-3 flex items-center gap-2"><CarFront className="h-4 w-4 text-[#66a3ff]" /><h2 className="text-[0.82rem] font-bold text-white">Leads by vehicle</h2></div><div className="grid gap-2.5">{response.vehicle_summary.length ? response.vehicle_summary.map((item) => { const percentage = response.status_counts.all ? Math.max(5, (item.leads_count / response.status_counts.all) * 100) : 0; return <div key={item.vehicle_id} className="min-w-0"><div className="mb-1 flex items-center justify-between gap-3 text-[0.66rem]"><span className="min-w-0 truncate text-[#a8b3c2]">{formatVehicleName(item.vehicle ?? undefined)}</span><strong className="shrink-0 text-white">{item.leads_count} lead{item.leads_count === 1 ? "" : "s"}</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-[#203041]"><div className="h-full rounded-full bg-[#2f80ff]" style={{ width: `${percentage}%` }} /></div></div>; }) : <p className="text-[0.68rem] text-[#748195]">No vehicle leads yet.</p>}</div></Card>
      <Card className="min-w-0 p-3.5"><div className="mb-3 flex items-center gap-2"><Globe2 className="h-4 w-4 text-[#63d0e6]" /><h2 className="text-[0.82rem] font-bold text-white">Lead countries</h2></div><div className="grid grid-cols-2 gap-2">{response.country_summary.length ? response.country_summary.map((item) => <div key={item.country} className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0b1723] px-3 py-2"><span className="truncate text-[0.67rem] text-[#a8b3c2]">{item.country}</span><strong className="text-[0.72rem] text-white">{item.leads_count}</strong></div>) : <p className="col-span-2 text-[0.68rem] text-[#748195]">Country data will appear with new inquiries.</p>}</div></Card>
    </div>
    <Card className="p-3"><div className="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_auto]"><label className="flex h-10 min-w-0 items-center gap-2.5 rounded-lg border border-[#203041] bg-[#0b1723] px-3 focus-within:border-[#2f80ff]/60"><Search className="h-4 w-4 text-[#748195]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search buyer, contact, vehicle or stock number" className="min-w-0 flex-1 bg-transparent text-[0.75rem] text-white outline-none placeholder:text-[#5f6d81]" /></label><div className="flex gap-1.5 overflow-x-auto">{[{ value: "all", label: "All" }, ...leadStatuses].map((item) => <button key={item.value} type="button" onClick={() => setStatus(item.value as "all" | SellerLeadStatus)} className={`h-9 shrink-0 rounded-lg border px-3 text-[0.67rem] font-semibold ${status === item.value ? "border-[#2f80ff]/50 bg-[#2f80ff]/15 text-white" : "border-[#203041] bg-[#0b1723] text-[#8e9bad]"}`}>{item.label} <span className="text-[#5f7187]">{response.status_counts[item.value as "all" | SellerLeadStatus] ?? 0}</span></button>)}</div></div></Card>
    {error ? <div className="rounded-xl border border-[#ef5350]/25 bg-[#ef5350]/8 px-4 py-3 text-xs text-[#ff9b9b]">{error}</div> : null}
    {isLoading && response.data.length === 0 ? <div className="grid gap-3 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-40 animate-pulse rounded-xl border border-[#203041] bg-[#101c29]" />)}</div> : response.data.length === 0 ? <Card className="grid min-h-64 place-items-center p-6 text-center"><div><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#2f80ff]/12 text-[#66a3ff]"><Users className="h-6 w-6" /></div><h2 className="mt-3 text-sm font-bold text-white">No leads yet</h2><p className="mt-1 max-w-sm text-xs leading-5 text-[#748195]">Buyer inquiries will appear here automatically after they click Interested.</p></div></Card> : <>
      <div className="grid gap-3 md:hidden">{response.data.map((lead) => <LeadMobileCard key={lead.id} lead={lead} updatingId={updatingId} onStatusChange={handleStatusChange} />)}</div>
      <LeadsTable leads={response.data} sort={sort} direction={direction} updatingId={updatingId} onSort={handleSort} onStatusChange={handleStatusChange} />
      {response.meta.last_page > 1 ? <div className="flex items-center justify-between rounded-xl border border-[#203041] bg-[#101c29] px-3 py-2"><span className="text-[0.68rem] text-[#748195]">Page {response.meta.current_page} of {response.meta.last_page}</span><div className="flex gap-1.5"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-[#203041] text-[#a8b3c2] disabled:opacity-35"><ChevronLeft className="h-4 w-4" /></button><button type="button" disabled={page >= response.meta.last_page} onClick={() => setPage((current) => current + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-[#203041] text-[#a8b3c2] disabled:opacity-35"><ChevronRight className="h-4 w-4" /></button></div></div> : null}
    </>}
  </section>;
}
