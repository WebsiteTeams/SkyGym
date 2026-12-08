"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  CreditCard,
  Dumbbell,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminApi } from "@/lib/admin-client";
import { SessionCtx, Skeleton, type AdminUser } from "./ui";

type NavItem = { href: string; label: string; Icon: typeof Inbox; ownerOnly?: boolean; badge?: "enquiries" | "bookings" };

const groups: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", Icon: LayoutDashboard }] },
  {
    title: "Leads",
    items: [
      { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox, badge: "enquiries" },
      { href: "/admin/bookings", label: "Trial bookings", Icon: CalendarDays, badge: "bookings" },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/plans", label: "Membership plans", Icon: CreditCard },
      { href: "/admin/content", label: "Home & About", Icon: FileText },
      { href: "/admin/facilities", label: "Facilities", Icon: Dumbbell },
      { href: "/admin/trainers", label: "Trainers", Icon: UserRound },
      { href: "/admin/gallery", label: "Gallery", Icon: Images },
      { href: "/admin/testimonials", label: "Testimonials", Icon: MessageSquareQuote },
      { href: "/admin/blog", label: "Blog posts", Icon: Newspaper },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/settings", label: "Settings", Icon: Settings, ownerOnly: true },
      { href: "/admin/users", label: "Admin users", Icon: ShieldCheck, ownerOnly: true },
      { href: "/admin/account", label: "My account", Icon: KeyRound },
    ],
  },
];

const allItems = groups.flatMap((g) => g.items);

type Counts = { enquiries: number; bookings: number };

/** Reads the current time, which cannot be prerendered, so it must stay inside <Suspense>. */
function Today() {
  return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Counts>({ enquiries: 0, bookings: 0 });
  const mainRef = useRef<HTMLElement>(null);
  const firstRoute = useRef(true);

  // After navigating, move focus to the page content so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    adminApi<AdminUser>("/api/auth/me").then((r) => r.ok && setUser(r.data));
  }, []);

  // Refresh the "needs attention" badges whenever the admin moves between pages.
  useEffect(() => {
    adminApi<{ enquiries: { byStatus: Record<string, number> }; bookings: { byStatus: Record<string, number> } }>("/api/admin/stats").then(
      (r) => r.ok && setCounts({ enquiries: r.data.enquiries.byStatus.new ?? 0, bookings: r.data.bookings.byStatus.pending ?? 0 }),
    );
  }, [pathname]);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Close the mobile menu with Escape and stop the page behind it from scrolling.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  async function logout() {
    await adminApi("/api/auth/logout", { method: "POST" });
    window.location.replace("/admin/login");
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = allItems.find((i) => isActive(i.href));
  const initials = user?.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const nav = (layoutGroup: string) => (
    <nav className="relative flex h-full flex-col overflow-hidden" aria-label="Admin">

      <div className="relative flex h-[4.5rem] items-center gap-3 px-6">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-royal">
          <svg viewBox="0 0 32 32" className="size-6 text-white" aria-hidden>
            <path d="M4 22 13 9l5 7 3-4 7 10z" fill="currentColor" opacity=".35" />
            <path d="M4 24h24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M9 20 15.5 11l4 5.5 2.5-3.2L27 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </span>
        <div className="leading-none">
          <p className="font-display text-lg font-extrabold tracking-tight text-white">SKY GYM</p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.24em] text-white/45 uppercase">Admin panel</p>
        </div>
      </div>

      <div className="relative flex-1 space-y-7 overflow-y-auto px-4 pt-4 pb-6 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.2em] text-white/35 uppercase">{g.title}</p>
            <ul className="space-y-1">
              {g.items
                .filter((i) => !i.ownerOnly || user?.role === "owner")
                .map(({ href, label, Icon, badge }) => {
                  const active = isActive(href);
                  const n = badge ? counts[badge] : 0;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                          active ? "text-white" : "text-white/60 hover:text-white",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={`${layoutGroup}-active`}
                            className="absolute inset-0 -z-0 rounded-lg bg-royal"
                            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                          />
                        )}
                        {!active && <span className="absolute inset-0 rounded-lg bg-white/0 transition-colors duration-200 group-hover:bg-white/[0.06]" aria-hidden />}
                        <Icon className="relative size-[18px]" aria-hidden />
                        <span className="relative flex-1">{label}</span>
                        {n > 0 && (
                          <span
                            className={cn(
                              "relative inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold",
                              active ? "bg-white text-royal" : "bg-royal text-white",
                            )}
                            aria-label={`${n} need attention`}
                          >
                            {n > 99 ? "99+" : n}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>

      {/* profile + actions */}
      <div className="relative m-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        {user && (
          <div className="flex items-center gap-3 px-1 pb-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-royal font-display text-sm font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-white/50">{user.email}</p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] px-2 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <ExternalLink className="size-3.5" aria-hidden /> Website
          </a>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.06] px-2 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-error/80 hover:text-white"
          >
            <LogOut className="size-3.5" aria-hidden /> Sign out
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <SessionCtx.Provider value={user}>
      <div className="lg:pl-[17rem]">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] bg-[#10141f] lg:block">{nav("desktop")}</aside>

        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
              <motion.button
                type="button"
                className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.aside
                className="relative h-full w-[17rem] max-w-[85vw] bg-[#10141f] shadow-2xl"
                initial={reduce ? false : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={reduce ? { opacity: 0 } : { x: "-100%" }}
                transition={{ type: "spring", stiffness: 340, damping: 36 }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="absolute top-4 right-3 z-10 rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-5" />
                </button>
                {nav("mobile")}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <header className="sticky top-0 z-30 flex h-[4.5rem] items-center gap-3 border-b border-line/80 bg-white/80 px-4 backdrop-blur-xl sm:px-8">
          <button type="button" className="-ml-1 rounded-lg p-2 text-navy hover:bg-mist lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-navy sm:text-lg">{current?.label ?? "Admin"}</p>
            <p className="hidden text-xs text-muted sm:block">
              <Suspense fallback={" "}>
                <Today />
              </Suspense>
            </p>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="hidden items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors duration-200 hover:border-royal hover:text-royal md:inline-flex"
          >
            <ExternalLink className="size-4" aria-hidden /> View website
          </a>
          {user && (
            <Link href="/admin/account" className="flex items-center gap-3 rounded-full py-1 pr-1 pl-3 transition-colors hover:bg-mist" aria-label="My account">
              <span className="hidden text-right leading-tight sm:block">
                <span className="block text-sm font-semibold text-navy">{user.name}</span>
                <span className="block text-xs text-muted capitalize">{user.role}</span>
              </span>
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-royal font-display text-sm font-bold text-white ring-2 ring-ice">
                {initials}
              </span>
            </Link>
          )}
        </header>

        <main ref={mainRef} tabIndex={-1} className="px-4 py-8 outline-none sm:px-8 lg:py-10">
          {user ? (
            <motion.div
              key={pathname}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-[90rem]"
            >
              {children}
            </motion.div>
          ) : (
            <div className="mx-auto max-w-[90rem] space-y-4" role="status" aria-label="Loading admin">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96 max-w-full" />
              <Skeleton className="mt-6 h-32 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          )}
        </main>
      </div>
    </SessionCtx.Provider>
  );
}
