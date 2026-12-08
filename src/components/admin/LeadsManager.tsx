"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, ChevronsUpDown, Inbox, Mail, Phone, Search, Send, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/admin-client";
import { useAdminData } from "@/hooks/useAdminData";
import { cn, formatDate, phoneDigits, whatsappLink } from "@/lib/utils";
import { TRIAL_TIME_SLOTS } from "@/config/constants";
import { WhatsAppIcon } from "@/components/common/SocialIcons";
import { AdminButton, Drawer, ErrorBlock, Skeleton, useAdminUser, useToast } from "./ui";

interface Note {
  id?: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  status: string;
  message?: string;
  notes: Note[];
  createdAt: string;
  // enquiries
  interestedPlan?: string;
  source?: string;
  // bookings
  preferredDate?: string;
  preferredTime?: string;
  fitnessGoal?: string;
}

interface ListResponse {
  items: Lead[];
  total: number;
  page: number;
  pages: number;
}

interface Counts {
  total: number;
  lastWeek: number;
  byStatus: Record<string, number>;
}

type Kind = "enquiries" | "bookings";

const CONFIG = {
  enquiries: {
    title: "Enquiry desk",
    noun: "enquiry",
    path: ["new", "contacted", "follow-up", "converted"],
    exits: ["closed"],
    fresh: "new",
    won: "converted",
    wonLabel: "Conversion rate",
  },
  bookings: {
    title: "Trial desk",
    noun: "booking",
    path: ["pending", "confirmed", "completed"],
    exits: ["rescheduled", "rejected", "no-show"],
    fresh: "pending",
    won: "completed",
    wonLabel: "Completion rate",
  },
} as const;

const TONE: Record<string, { dot: string; chip: string }> = {
  new: { dot: "bg-royal", chip: "bg-royal/10 text-royal" },
  pending: { dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800" },
  contacted: { dot: "bg-sky-500", chip: "bg-sky-50 text-sky-800" },
  "follow-up": { dot: "bg-amber-500", chip: "bg-amber-50 text-amber-800" },
  confirmed: { dot: "bg-sky-500", chip: "bg-sky-50 text-sky-800" },
  converted: { dot: "bg-success", chip: "bg-success/10 text-success" },
  completed: { dot: "bg-success", chip: "bg-success/10 text-success" },
  rescheduled: { dot: "bg-violet-500", chip: "bg-violet-50 text-violet-800" },
  rejected: { dot: "bg-error", chip: "bg-error/10 text-error" },
  "no-show": { dot: "bg-error", chip: "bg-error/10 text-error" },
  closed: { dot: "bg-slate-400", chip: "bg-slate-100 text-slate-600" },
};

const label = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)).replace("-", " ");

/* ---------- small helpers ---------- */

const hoursSince = (iso: string) => Math.max(0, (Date.now() - new Date(iso).getTime()) / 3_600_000);

function age(iso: string) {
  const h = hoursSince(iso);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m`;
  if (h < 24) return `${Math.floor(h)}h`;
  return `${Math.floor(h / 24)}d`;
}

function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return (
    <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-ice text-xs font-bold text-royal", className)} aria-hidden>
      {initials}
    </span>
  );
}

function StatusSelect({ lead, statuses, disabled, onChange }: { lead: Lead; statuses: readonly string[]; disabled?: boolean; onChange: (s: string) => void }) {
  const tone = TONE[lead.status] ?? TONE.closed;
  return (
    <span className={cn("relative inline-flex items-center rounded-md", tone.chip)}>
      <span className={cn("pointer-events-none absolute left-2.5 size-1.5 rounded-full", tone.dot)} aria-hidden />
      <select
        aria-label={`Status of ${lead.name}`}
        value={lead.status}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-32 cursor-pointer appearance-none rounded-md bg-transparent pr-7 pl-6 text-xs font-semibold outline-none hover:ring-1 hover:ring-current/30 focus-visible:ring-2 focus-visible:ring-royal disabled:cursor-wait disabled:opacity-60"
      >
        {statuses.map((s) => (
          <option key={s} value={s} className="bg-white text-navy">
            {label(s)}
          </option>
        ))}
      </select>
      <ChevronsUpDown className="pointer-events-none absolute right-2 size-3 opacity-60" aria-hidden />
    </span>
  );
}

const iconButton = "inline-flex size-8 items-center justify-center rounded-md text-body transition-colors hover:bg-ice hover:text-royal";

function QuickActions({ lead }: { lead: Lead }) {
  const wa = whatsappLink(lead.phone, `Hi ${lead.name.split(" ")[0]}, this is SKY Gym & Fitness Center.`);
  return (
    <span className="flex items-center justify-end gap-0.5">
      <a href={`tel:+${phoneDigits(lead.phone)}`} aria-label={`Call ${lead.name}`} title="Call" className={iconButton}>
        <Phone className="size-4" />
      </a>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.name}`} title="WhatsApp" className={iconButton}>
          <WhatsAppIcon className="size-4" />
        </a>
      )}
      {lead.email ? (
        <a href={`mailto:${lead.email}`} aria-label={`Email ${lead.name}`} title="Email" className={iconButton}>
          <Mail className="size-4" />
        </a>
      ) : (
        <span className="size-8" aria-hidden />
      )}
    </span>
  );
}

function SortHeader({ field, sort, onSort, children, className }: { field: string; sort: Sort; onSort: (f: string) => void; children: ReactNode; className?: string }) {
  const on = sort.field === field;
  const Icon = !on ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={cn("px-3 font-semibold", className)}>
      <button type="button" onClick={() => onSort(field)} className={cn("-mx-1 inline-flex items-center gap-1 rounded px-1 py-2.5 hover:text-navy", on && "text-navy")}>
        {children}
        <Icon className={cn("size-3.5", !on && "opacity-40")} aria-hidden />
      </button>
    </th>
  );
}

const checkbox = "size-4 cursor-pointer rounded accent-royal";

type Sort = { field: string; dir: "asc" | "desc" };

/* ---------- page ---------- */

export function LeadsManager({ kind }: { kind: Kind }) {
  const cfg = CONFIG[kind];
  const isBooking = kind === "bookings";
  const statuses: readonly string[] = [...cfg.path, ...cfg.exits];
  const toast = useToast();
  const user = useAdminUser();
  const isOwner = user?.role === "owner";
  const searchRef = useRef<HTMLInputElement>(null);

  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [sort, setSort] = useState<Sort>({ field: "createdAt", dir: "desc" });
  const [selected, setSelected] = useState<Lead | null>(null);
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
      setChecked(new Set());
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  // "/" jumps to search, unless the user is already typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || (e.target as HTMLElement).closest("input, textarea, select, dialog")) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const params = new URLSearchParams({ page: String(page), limit: String(limit), sort: sort.field, dir: sort.dir });
  if (debouncedQ) params.set("q", debouncedQ);
  if (status) params.set("status", status);
  const { data, error, reload: load, setData } = useAdminData<ListResponse>(`/api/admin/${kind}?${params}`);
  const { data: stats, reload: reloadStats } = useAdminData<Record<Kind, Counts>>("/api/admin/stats");
  const counts = stats?.[kind] ?? null;

  const items = data?.items ?? [];
  const picked = items.filter((i) => checked.has(i.id));
  const allPicked = items.length > 0 && picked.length === items.length;

  /** Any change of view drops the row selection so bulk actions never hit hidden records. */
  function view(change: () => void) {
    change();
    setChecked(new Set());
  }

  const onSort = (field: string) =>
    view(() => {
      setSort((s) => ({ field, dir: s.field === field ? (s.dir === "asc" ? "desc" : "asc") : field === "name" ? "asc" : "desc" }));
      setPage(1);
    });

  function toggle(id: string) {
    setChecked((c) => {
      const next = new Set(c);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function updated(lead: Lead) {
    setSelected((s) => (s?.id === lead.id ? lead : s));
    setData((d) => (d ? { ...d, items: d.items.map((i) => (i.id === lead.id ? lead : i)) } : d));
    reloadStats();
  }

  async function setLeadStatus(lead: Lead, next: string) {
    setBusy((b) => new Set(b).add(lead.id));
    const res = await adminApi<Lead>(`/api/admin/${kind}/${lead.id}`, { method: "PATCH", json: { status: next } });
    setBusy((b) => new Set([...b].filter((id) => id !== lead.id)));
    if (res.ok) {
      updated(res.data);
      toast("success", `${lead.name} moved to ${label(next)}`);
    } else toast("error", res.error);
  }

  async function bulk(leads: Lead[], init: { method: "PATCH" | "DELETE"; json?: unknown }, done: string) {
    setBusy(new Set(leads.map((l) => l.id)));
    const results = await Promise.all(leads.map((l) => adminApi(`/api/admin/${kind}/${l.id}`, init)));
    setBusy(new Set());
    const failed = results.filter((r) => !r.ok).length;
    if (failed) toast("error", `${failed} of ${leads.length} could not be changed. Try again.`);
    else toast("success", done);
    setChecked(new Set());
    load();
    reloadStats();
  }

  async function remove(leads: Lead[]) {
    const what = leads.length === 1 ? `the ${cfg.noun} from ${leads[0].name}` : `${leads.length} ${kind}`;
    if (!window.confirm(`Permanently delete ${what}?`)) return;
    setSelected(null);
    await bulk(leads, { method: "DELETE" }, "Deleted");
  }

  const tabs = ["", ...statuses];
  const planHeading = isBooking ? "Requested slot" : "Interested in";
  const detailCell = (l: Lead) =>
    isBooking ? `${formatDate(l.preferredDate, { day: "numeric", month: "short", timeZone: "UTC" })}, ${l.preferredTime}` : l.interestedPlan || "Not specified";
  const preview = (l: Lead) => (isBooking ? l.fitnessGoal || l.message : l.message) || l.email || "No message";
  const isOverdue = (l: Lead) => l.status === cfg.fresh && hoursSince(l.createdAt) >= 24;
  const first = data ? (data.page - 1) * limit + 1 : 0;

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-sans text-xl font-bold text-navy">{isBooking ? "Trial bookings" : "Enquiries"}</h1>
          <p className="text-sm text-body tabular-nums">
            {counts ? `${counts.byStatus[cfg.fresh] ?? 0} awaiting reply, ${counts.lastWeek} received in the last 7 days` : "Loading totals"}
          </p>
        </div>
        <label className="relative block sm:w-80">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or email" className="field h-9 py-0 pr-9 pl-9 text-sm" />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:text-navy">
              <X className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-line px-1.5 font-sans text-xs text-muted">/</kbd>
          )}
        </label>
      </div>

      <div className="@container overflow-hidden rounded-xl border border-line bg-white">
        {picked.length > 0 ? (
          <div className="flex min-h-12 flex-wrap items-center gap-3 border-b border-line bg-navy px-4 py-2 text-sm text-white" role="region" aria-label="Bulk actions">
            <span className="font-semibold tabular-nums">{picked.length} selected</span>
            <select
              aria-label="Set status of selected"
              value=""
              disabled={busy.size > 0}
              onChange={(e) => bulk(picked, { method: "PATCH", json: { status: e.target.value } }, `${picked.length} moved to ${label(e.target.value)}`)}
              className="h-8 cursor-pointer rounded-md border border-white/25 bg-navy px-2 text-sm font-semibold"
            >
              <option value="" disabled>
                Set status
              </option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {label(s)}
                </option>
              ))}
            </select>
            {isOwner && (
              <button type="button" disabled={busy.size > 0} onClick={() => remove(picked)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 font-semibold hover:bg-error disabled:opacity-60">
                <Trash2 className="size-4" /> Delete
              </button>
            )}
            <button type="button" onClick={() => setChecked(new Set())} className="ml-auto h-8 rounded-md px-2.5 text-white/70 hover:bg-white/10 hover:text-white">
              Clear selection
            </button>
          </div>
        ) : (
          <nav aria-label="Filter by status" className="flex min-h-12 gap-1 overflow-x-auto border-b border-line px-2 [scrollbar-width:none]">
            {tabs.map((s) => {
              const on = status === s;
              const count = s ? counts?.byStatus[s] ?? 0 : counts?.total;
              return (
                <button
                  key={s || "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    view(() => {
                      setStatus(s);
                      setPage(1);
                    })
                  }
                  className={cn("relative flex shrink-0 items-center gap-2 px-3 text-sm font-semibold transition-colors", on ? "text-navy" : "text-body hover:text-navy")}
                >
                  {s ? label(s) : "All"}
                  <span className={cn("rounded px-1.5 text-xs tabular-nums", on ? "bg-royal text-white" : "bg-mist text-body")}>{counts ? count : "–"}</span>
                  {on && <span className="absolute inset-x-2 bottom-0 h-0.5 bg-royal" aria-hidden />}
                </button>
              );
            })}
          </nav>
        )}

        {error ? (
          <div className="p-4">
            <ErrorBlock message={error} onRetry={load} />
          </div>
        ) : !data ? (
          <div className="divide-y divide-line">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex h-14 items-center gap-4 px-4">
                <Skeleton className="size-8" />
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="ml-auto h-6 w-24" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Inbox className="mb-3 size-6 text-muted" aria-hidden />
            <p className="font-semibold text-navy">{debouncedQ || status ? "Nothing matches" : `No ${kind} yet`}</p>
            <p className="mt-1 text-sm text-body">{debouncedQ || status ? "Clear the search or choose another status." : "Website submissions will land here."}</p>
          </div>
        ) : (
          <>
            {/* wide containers: table */}
            <table className="hidden w-full table-fixed text-left text-sm @2xl:table">
              <thead className="border-b border-line bg-mist text-xs text-body">
                <tr>
                  <th scope="col" className="w-12 px-4">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      className={checkbox}
                      checked={allPicked}
                      ref={(el) => {
                        if (el) el.indeterminate = picked.length > 0 && !allPicked;
                      }}
                      onChange={() => setChecked(allPicked ? new Set() : new Set(items.map((i) => i.id)))}
                    />
                  </th>
                  <SortHeader field="name" sort={sort} onSort={onSort}>
                    Name
                  </SortHeader>
                  <th scope="col" className="hidden w-40 px-3 font-semibold @4xl:table-cell">
                    Phone
                  </th>
                  {isBooking ? (
                    <SortHeader field="preferredDate" sort={sort} onSort={onSort} className="hidden w-44 @5xl:table-cell">
                      {planHeading}
                    </SortHeader>
                  ) : (
                    <th scope="col" className="hidden w-36 px-3 font-semibold @5xl:table-cell">
                      {planHeading}
                    </th>
                  )}
                  <SortHeader field="status" sort={sort} onSort={onSort} className="w-40">
                    Status
                  </SortHeader>
                  <SortHeader field="createdAt" sort={sort} onSort={onSort} className="w-24">
                    Age
                  </SortHeader>
                  <th scope="col" className="w-32 px-4 text-right font-semibold">
                    Contact
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((l) => (
                  <tr key={l.id} className={cn("h-14 transition-colors", checked.has(l.id) || selected?.id === l.id ? "bg-ice" : "hover:bg-mist")}>
                    <td className="px-4">
                      <input type="checkbox" aria-label={`Select ${l.name}`} className={checkbox} checked={checked.has(l.id)} onChange={() => toggle(l.id)} />
                    </td>
                    <td className="px-3">
                      <button type="button" onClick={() => setSelected(l)} className="group flex w-full min-w-0 items-center gap-3 py-2 text-left">
                        <Avatar name={l.name} />
                        <span className="min-w-0">
                          <span className={cn("block truncate text-navy group-hover:text-royal", l.status === cfg.fresh ? "font-bold" : "font-medium")}>{l.name}</span>
                          <span className="block truncate text-xs text-body">{preview(l)}</span>
                        </span>
                      </button>
                    </td>
                    <td className="hidden truncate px-3 text-navy tabular-nums @4xl:table-cell">{l.phone}</td>
                    <td className="hidden truncate px-3 text-body @5xl:table-cell">{detailCell(l)}</td>
                    <td className="px-3">
                      <StatusSelect lead={l} statuses={statuses} disabled={busy.has(l.id)} onChange={(s) => setLeadStatus(l, s)} />
                    </td>
                    <td className="px-3 tabular-nums" title={formatDate(l.createdAt, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}>
                      {isOverdue(l) ? <span className="rounded bg-error/10 px-1.5 py-0.5 text-xs font-bold text-error">{age(l.createdAt)} late</span> : <span className="text-body">{age(l.createdAt)}</span>}
                    </td>
                    <td className="px-4">
                      <QuickActions lead={l} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* narrow containers: stacked rows */}
            <ul className="divide-y divide-line @2xl:hidden">
              {items.map((l) => (
                <li key={l.id} className={cn("flex gap-3 px-4 py-3", checked.has(l.id) && "bg-ice")}>
                  <input type="checkbox" aria-label={`Select ${l.name}`} className={cn(checkbox, "mt-1")} checked={checked.has(l.id)} onChange={() => toggle(l.id)} />
                  <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => setSelected(l)} className="block w-full text-left">
                      <span className="flex justify-between gap-3">
                        <span className="truncate font-bold text-navy">{l.name}</span>
                        <span className={cn("shrink-0 text-xs tabular-nums", isOverdue(l) ? "font-bold text-error" : "text-body")}>
                          {age(l.createdAt)}
                          {isOverdue(l) && " late"}
                        </span>
                      </span>
                      <span className="block truncate text-sm text-body">{preview(l)}</span>
                    </button>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <StatusSelect lead={l} statuses={statuses} disabled={busy.has(l.id)} onChange={(s) => setLeadStatus(l, s)} />
                      <QuickActions lead={l} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {data && data.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-xs text-body">
            <span className="tabular-nums">
              {first}–{first + items.length - 1} of {data.total}
            </span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                Rows
                <select
                  value={limit}
                  onChange={(e) =>
                    view(() => {
                      setLimit(Number(e.target.value));
                      setPage(1);
                    })
                  }
                  className="h-8 cursor-pointer rounded-md border border-line bg-white px-2 text-navy"
                >
                  {[20, 50, 100].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <span className="flex">
                <AdminButton variant="ghost" disabled={page <= 1} onClick={() => view(() => setPage((p) => p - 1))} aria-label="Previous page">
                  <ChevronLeft className="size-4" />
                </AdminButton>
                <AdminButton variant="ghost" disabled={page >= data.pages} onClick={() => view(() => setPage((p) => p + 1))} aria-label="Next page">
                  <ChevronRight className="size-4" />
                </AdminButton>
              </span>
            </div>
          </div>
        )}
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={isBooking ? "Trial booking" : "Enquiry"}>
        {selected && (
          <div className="-mx-6 -my-6">
            <LeadDetail key={selected.id} lead={selected} kind={kind} onUpdated={updated} onDelete={isOwner ? () => remove([selected]) : undefined} />
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ---------- detail ---------- */

function LeadDetail({ lead, kind, onUpdated, onDelete }: { lead: Lead; kind: Kind; onUpdated: (l: Lead) => void; onDelete?: () => void }) {
  const cfg = CONFIG[kind];
  const toast = useToast();
  const isBooking = kind === "bookings";
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [date, setDate] = useState(lead.preferredDate?.slice(0, 10) ?? "");
  const [time, setTime] = useState(lead.preferredTime ?? "");
  const wa = whatsappLink(lead.phone, `Hi ${lead.name.split(" ")[0]}, this is SKY Gym & Fitness Center.`);
  const step = (cfg.path as readonly string[]).indexOf(lead.status);

  async function patch(body: Record<string, unknown>, done: string) {
    setBusy(done);
    const res = await adminApi<Lead>(`/api/admin/${kind}/${lead.id}`, { method: "PATCH", json: body });
    setBusy(null);
    if (res.ok) {
      onUpdated(res.data);
      toast("success", done);
      return true;
    }
    toast("error", res.error);
    return false;
  }

  const move = (s: string) => s !== lead.status && patch({ status: s }, `Moved to ${label(s)}`);

  const facts: [string, ReactNode][] = [
    ["Phone", lead.phone],
    ["Email", lead.email || "Not given"],
    ...(isBooking
      ? ([
          ["Requested slot", `${formatDate(lead.preferredDate, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}, ${lead.preferredTime}`],
          ["Fitness goal", lead.fitnessGoal || "Not given"],
        ] as [string, ReactNode][])
      : ([
          ["Interested in", lead.interestedPlan || "Not specified"],
          ["Came from", <span key="s" className="capitalize">{lead.source || "Website"}</span>],
        ] as [string, ReactNode][])),
  ];

  const action = "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors";

  return (
    <article>
      <header className="border-b border-line p-6 lg:px-8">
        <div className="flex items-start gap-4">
          <Avatar name={lead.name} className="size-14 bg-navy text-lg text-white" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-extrabold break-words text-navy">{lead.name}</h2>
            <p className="mt-0.5 text-sm text-muted">Received {formatDate(lead.createdAt, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
          </div>
          {onDelete && (
            <button type="button" onClick={onDelete} aria-label={`Delete ${cfg.noun}`} className="rounded-lg p-2 text-muted transition-colors hover:bg-error/10 hover:text-error">
              <Trash2 className="size-5" />
            </button>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={`tel:+${phoneDigits(lead.phone)}`} className={cn(action, "bg-royal text-white hover:bg-royal-hover")}>
            <Phone className="size-4" /> Call
          </a>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(action, "border border-line text-navy hover:border-[#25D366] hover:bg-[#25D366]/10")}>
              <WhatsAppIcon className="size-4 text-[#1da851]" /> WhatsApp
            </a>
          )}
          {lead.email && (
            <a href={`mailto:${lead.email}`} className={cn(action, "border border-line text-navy hover:border-royal")}>
              <Mail className="size-4" /> Email
            </a>
          )}
        </div>
      </header>

      <div className="space-y-8 p-6 lg:px-8">
        <section>
          <h3 className="mb-3 text-sm font-bold text-navy">Progress</h3>
          <ol className="flex">
            {cfg.path.map((s, i) => {
              const done = step >= 0 && i < step;
              const current = i === step;
              return (
                <li key={s} className="relative flex-1">
                  {i > 0 && <span className={cn("absolute top-4 right-1/2 h-0.5 w-full", i <= step ? "bg-royal" : "bg-line")} aria-hidden />}
                  <button type="button" disabled={!!busy} aria-current={current ? "step" : undefined} onClick={() => move(s)} className="group relative z-[1] flex w-full flex-col items-center gap-2 disabled:opacity-60">
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all",
                        done && "border-royal bg-royal text-white",
                        current && "border-royal bg-white text-royal ring-4 ring-royal/15",
                        !done && !current && "border-line bg-white text-muted group-hover:border-royal group-hover:text-royal",
                      )}
                    >
                      {done ? <Check className="size-4" /> : i + 1}
                    </span>
                    <span className={cn("text-xs font-semibold", current ? "text-royal" : "text-body")}>{label(s)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">Or mark as</span>
            {cfg.exits.map((s) => (
              <button
                key={s}
                type="button"
                disabled={!!busy}
                aria-pressed={lead.status === s}
                onClick={() => move(s)}
                className={cn("rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60", lead.status === s ? "border-navy bg-navy text-white" : "border-line text-body hover:border-navy hover:text-navy")}
              >
                {label(s)}
              </button>
            ))}
          </div>
        </section>

        {lead.message && (
          <section>
            <h3 className="mb-3 text-sm font-bold text-navy">Their message</h3>
            <blockquote className="rounded-2xl rounded-tl-sm bg-ice px-5 py-4 text-[15px] leading-relaxed whitespace-pre-line text-navy">{lead.message}</blockquote>
          </section>
        )}

        <dl className="grid gap-x-8 gap-y-5 border-y border-line py-5 sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="mt-1 font-semibold break-words text-navy">{v}</dd>
            </div>
          ))}
        </dl>

        {isBooking && (
          <section>
            <h3 className="mb-3 text-sm font-bold text-navy">Reschedule</h3>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input type="date" aria-label="New date" value={date} onChange={(e) => setDate(e.target.value)} className="field py-2 text-sm sm:w-44" />
              <select aria-label="New time" value={time} onChange={(e) => setTime(e.target.value)} className="field py-2 text-sm">
                {TRIAL_TIME_SLOTS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <AdminButton
                variant="secondary"
                loading={busy === "Booking rescheduled"}
                disabled={date === lead.preferredDate?.slice(0, 10) && time === lead.preferredTime}
                onClick={() => patch({ preferredDate: date, preferredTime: time, status: "rescheduled" }, "Booking rescheduled")}
              >
                Save
              </AdminButton>
            </div>
          </section>
        )}

        <section>
          <h3 className="mb-3 text-sm font-bold text-navy">Team notes</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!note.trim()) return;
              if (await patch({ note: note.trim() }, "Note added")) setNote("");
            }}
            className="flex gap-2"
          >
            <input aria-label="New note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What happened on the call?" className="field py-2.5 text-sm" maxLength={1000} />
            <AdminButton type="submit" loading={busy === "Note added"} disabled={!note.trim()}>
              <Send className="size-4" /> Add
            </AdminButton>
          </form>
          {lead.notes.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No notes yet. Only staff can see them.</p>
          ) : (
            <ul className="mt-5 space-y-4 border-l-2 border-line pl-5">
              {[...lead.notes].reverse().map((n, i) => (
                <li key={n.id ?? i} className="relative text-sm before:absolute before:top-1.5 before:-left-[26px] before:size-2.5 before:rounded-full before:bg-royal before:ring-4 before:ring-white">
                  <p className="whitespace-pre-line text-navy">{n.text}</p>
                  <p className="mt-1 text-xs text-muted">
                    {n.author}, {formatDate(n.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </article>
  );
}
