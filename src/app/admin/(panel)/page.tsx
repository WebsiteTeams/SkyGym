"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, ChevronRight, CreditCard, Dumbbell, Images, Inbox, MessageSquareQuote, Newspaper, PenSquare, UserRound, type LucideIcon } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { cn, formatDate } from "@/lib/utils";
import { BOOKING_STATUSES, ENQUIRY_STATUSES } from "@/config/constants";
import { Badge, Card, ErrorBlock, Skeleton, useAdminUser } from "@/components/admin/ui";

type Count = { total: number; live: number };

interface Stats {
  enquiries: { total: number; lastWeek: number; byStatus: Record<string, number> };
  bookings: { total: number; lastWeek: number; byStatus: Record<string, number> };
  plans: { total: number; active: number };
  content?: { trainers: Count; facilities: Count; gallery: Count; testimonials: Count; blog: Count };
  recentEnquiries: { id: string; name: string; phone: string; interestedPlan?: string; status: string; createdAt: string }[];
  recentBookings: { id: string; name: string; phone: string; preferredDate: string; preferredTime: string; status: string; createdAt: string }[];
}

/** Status colours, matching the status badges used across the admin. Every colour is paired with a text label. */
const STATUS_BAR: Record<string, string> = {
  new: "bg-royal",
  contacted: "bg-sky-600",
  "follow-up": "bg-amber-500",
  converted: "bg-emerald-600",
  closed: "bg-slate-400",
  pending: "bg-amber-500",
  confirmed: "bg-emerald-600",
  rescheduled: "bg-violet-600",
  completed: "bg-teal-700",
  rejected: "bg-red-600",
  "no-show": "bg-rose-400",
};

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function DashboardPage() {
  const user = useAdminUser();
  const { data: stats, error, reload } = useAdminData<Stats>("/api/admin/stats");
  const [hello] = useState(() => greeting(new Date().getHours()));

  if (error) return <ErrorBlock message={error} onRetry={reload} />;
  if (!stats) return <DashboardSkeleton />;

  const newEnquiries = stats.enquiries.byStatus.new ?? 0;
  const pendingBookings = stats.bookings.byStatus.pending ?? 0;
  const followUps = stats.enquiries.byStatus["follow-up"] ?? 0;

  const attention = [
    newEnquiries > 0 && { href: "/admin/enquiries", Icon: Inbox, text: `${plural(newEnquiries, "new enquiry", "new enquiries")} awaiting first contact`, action: "Reply" },
    pendingBookings > 0 && { href: "/admin/bookings", Icon: CalendarDays, text: `${plural(pendingBookings, "trial booking", "trial bookings")} to confirm`, action: "Review" },
    followUps > 0 && { href: "/admin/enquiries", Icon: Inbox, text: `${plural(followUps, "enquiry", "enquiries")} marked for follow-up`, action: "Follow up" },
  ].filter(Boolean) as { href: string; Icon: LucideIcon; text: string; action: string }[];

  const metrics = [
    { label: "Total enquiries", value: stats.enquiries.total, sub: `+${stats.enquiries.lastWeek} this week`, href: "/admin/enquiries" },
    { label: "New enquiries", value: newEnquiries, sub: "Awaiting first contact", href: "/admin/enquiries" },
    { label: "Trial bookings", value: stats.bookings.total, sub: `${pendingBookings} pending · +${stats.bookings.lastWeek} this week`, href: "/admin/bookings" },
    { label: "Membership plans", value: stats.plans.total, sub: `${stats.plans.active} visible on website`, href: "/admin/plans" },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-[1.75rem]">
            {hello}
            {user ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1.5 text-body">
            {attention.length > 0 ? `${plural(attention.length, "item needs", "items need")} your attention today.` : "You're all caught up. Here's how SKY Gym is doing."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <ActionLink href="/admin/enquiries" Icon={Inbox} primary>
            Open enquiries
          </ActionLink>
          <ActionLink href="/admin/bookings" Icon={CalendarDays}>
            Trial bookings
          </ActionLink>
          <ActionLink href="/admin/blog" Icon={PenSquare}>
            Write a post
          </ActionLink>
        </div>
      </header>

      {/* Needs attention — only when something is waiting */}
      {attention.length > 0 && (
        <Card className="border-royal/25 bg-ice/40">
          <h2 className="sr-only">Needs attention</h2>
          <ul className="divide-y divide-royal/10">
            {attention.map(({ href, Icon, text, action }) => (
              <li key={text}>
                <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors duration-200 hover:bg-ice/70">
                  <Icon className="size-[18px] shrink-0 text-royal" aria-hidden />
                  <span className="flex-1 text-sm font-medium text-navy">{text}</span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-royal">
                    {action}
                    <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Key metrics — one strip, divided */}
      <section aria-label="Key metrics" className="overflow-hidden rounded-xl border border-line">
        <ul className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {metrics.map(({ label, value, sub, href }) => (
            <li key={label} className="bg-white">
              <Link href={href} className="group block h-full px-5 py-5 transition-colors duration-200 hover:bg-mist/70 sm:px-6">
                <p className="flex items-center justify-between text-[13px] font-medium text-body">
                  {label}
                  <ChevronRight className="size-4 text-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100" aria-hidden />
                </p>
                <p className="mt-2 text-[1.75rem] leading-none font-semibold tracking-tight text-navy tabular-nums">{value}</p>
                <p className="mt-2 text-xs text-muted">{sub}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Status breakdowns */}
      <div className="grid gap-6 xl:grid-cols-2">
        <StatusOverview title="Enquiry pipeline" href="/admin/enquiries" statuses={ENQUIRY_STATUSES} counts={stats.enquiries.byStatus} total={stats.enquiries.total} />
        <StatusOverview title="Trial booking status" href="/admin/bookings" statuses={BOOKING_STATUSES} counts={stats.bookings.byStatus} total={stats.bookings.total} />
      </div>

      {/* Recent activity */}
      <div className="grid gap-6 xl:grid-cols-2">
        <RecentList
          title="Recent enquiries"
          href="/admin/enquiries"
          empty="Enquiries arrive from the Contact page and the “Enquire now” buttons on each membership plan. New ones appear here and in the sidebar badge."
          rows={stats.recentEnquiries.map((e) => ({ id: e.id, name: e.name, detail: e.interestedPlan || e.phone, status: e.status, date: e.createdAt }))}
        />
        <RecentList
          title="Recent trial bookings"
          href="/admin/bookings"
          empty="Visitors request a free trial from the Book a Trial page. Each request lands here as “pending” until you confirm a time."
          rows={stats.recentBookings.map((b) => ({
            id: b.id,
            name: b.name,
            detail: `${formatDate(b.preferredDate, { day: "numeric", month: "short", timeZone: "UTC" })} · ${b.preferredTime}`,
            status: b.status,
            date: b.createdAt,
          }))}
        />
      </div>

      {/* Website content inventory */}
      {stats.content && (
        <Card>
          <div className="flex items-baseline justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-navy">Website content</h2>
            <p className="text-xs text-muted">Live = visible to visitors</p>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-b-xl bg-line sm:grid-cols-2 xl:grid-cols-3 [&>li]:bg-white">
            <ContentRow href="/admin/plans" Icon={CreditCard} label="Membership plans" count={{ total: stats.plans.total, live: stats.plans.active }} />
            <ContentRow href="/admin/trainers" Icon={UserRound} label="Trainers" count={stats.content.trainers} />
            <ContentRow href="/admin/facilities" Icon={Dumbbell} label="Facilities" count={stats.content.facilities} />
            <ContentRow href="/admin/gallery" Icon={Images} label="Gallery photos" count={stats.content.gallery} />
            <ContentRow href="/admin/testimonials" Icon={MessageSquareQuote} label="Testimonials" count={stats.content.testimonials} />
            <ContentRow href="/admin/blog" Icon={Newspaper} label="Blog posts" count={stats.content.blog} liveLabel="published" />
          </ul>
        </Card>
      )}
    </div>
  );
}

/* ---------- pieces ---------- */

function ActionLink({ href, Icon, primary, children }: { href: string; Icon: LucideIcon; primary?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal",
        primary ? "bg-royal text-white hover:bg-royal-hover" : "border border-line bg-white text-navy hover:border-royal/40 hover:text-royal",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

function StatusOverview({ title, href, statuses, counts, total }: { title: string; href: string; statuses: readonly string[]; counts: Record<string, number>; total: number }) {
  const reduce = useReducedMotion();
  const summary = statuses.map((s) => `${s.replace("-", " ")} ${counts[s] ?? 0}`).join(", ");
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-navy">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline hover:underline-offset-4">
          Manage <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <div className="flex-1 px-5 py-5 sm:px-6">
        <p className="text-sm text-body">
          <span className="font-semibold text-navy tabular-nums">{total}</span> total
        </p>
        {total === 0 ? (
          <p className="mt-3 rounded-lg bg-mist px-4 py-3 text-sm text-body">No data yet — the breakdown fills in as leads arrive and you update their status.</p>
        ) : (
          <div className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`${title}: ${summary}`}>
            {statuses.map((s) => {
              const pct = ((counts[s] ?? 0) / total) * 100;
              return pct > 0 ? (
                <motion.span
                  key={s}
                  className={cn("h-full first:rounded-l-full last:rounded-r-full", STATUS_BAR[s] ?? "bg-slate-400")}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />
              ) : null;
            })}
          </div>
        )}
        <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {statuses.map((s) => {
            const n = counts[s] ?? 0;
            const pct = total ? Math.round((n / total) * 100) : 0;
            return (
              <li key={s} className="flex items-center gap-2.5 text-sm">
                <span className={cn("size-2 shrink-0 rounded-full", STATUS_BAR[s] ?? "bg-slate-400")} aria-hidden />
                <span className="flex-1 text-body capitalize">{s.replace("-", " ")}</span>
                <span className="font-semibold text-navy tabular-nums">{n}</span>
                <span className="w-9 text-right text-xs text-muted tabular-nums">{pct}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}

function RecentList({ title, href, rows, empty }: { title: string; href: string; empty: string; rows: { id: string; name: string; detail: string; status: string; date: string }[] }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-navy">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline hover:underline-offset-4">
          View all <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="flex-1 px-5 py-8 text-sm leading-relaxed text-body sm:px-6">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-4 px-5 py-3 sm:px-6">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-semibold text-navy" aria-hidden>
                {r.name
                  .split(/\s+/)
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy">{r.name}</p>
                <p className="truncate text-xs text-muted">{r.detail}</p>
              </div>
              <span className="hidden text-xs text-muted tabular-nums sm:inline">{formatDate(r.date, { day: "numeric", month: "short" })}</span>
              <Badge status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ContentRow({ href, Icon, label, count, liveLabel = "live" }: { href: string; Icon: LucideIcon; label: string; count: Count; liveLabel?: string }) {
  const empty = count.total === 0;
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors duration-200 hover:bg-mist/70 sm:px-6">
        <Icon className="size-[18px] shrink-0 text-muted transition-colors duration-200 group-hover:text-royal" aria-hidden />
        <span className="flex-1 text-sm font-medium text-navy">{label}</span>
        {empty ? (
          <span className="text-xs font-semibold text-royal">Add first</span>
        ) : (
          <span className="text-sm text-body tabular-nums">
            <span className="font-semibold text-navy">{count.total}</span>
            <span className="text-muted">
              {" "}
              · {count.live} {liveLabel}
            </span>
          </span>
        )}
        <ChevronRight className="size-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </li>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-[7.5rem] w-full rounded-xl" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
