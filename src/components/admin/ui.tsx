"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- layout pieces ---------- */

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-[2rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-body">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-line bg-white", className)}>{children}</div>
  );
}

/** Placeholder block shown while content loads (preferred over a mid-content spinner). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-line/70 motion-reduce:animate-none", className)} aria-hidden />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-5 animate-spin text-royal", className)} aria-label="Loading" />;
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-muted">
      <Spinner /> {label}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-error/20 bg-error/5 py-12 text-center text-error">
      <AlertCircle className="size-6" aria-hidden />
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-semibold underline">
          Try again
        </button>
      )}
    </div>
  );
}

const STATUS_TONES: Record<string, string> = {
  new: "bg-royal/10 text-royal",
  pending: "bg-amber-100 text-amber-800",
  contacted: "bg-sky-100 text-sky-800",
  "follow-up": "bg-amber-100 text-amber-800",
  confirmed: "bg-success/10 text-success",
  converted: "bg-success/10 text-success",
  completed: "bg-success/10 text-success",
  rescheduled: "bg-violet-100 text-violet-800",
  rejected: "bg-error/10 text-error",
  "no-show": "bg-error/10 text-error",
  closed: "bg-slate-100 text-slate-600",
  active: "bg-success/10 text-success",
  inactive: "bg-slate-100 text-slate-600",
  draft: "bg-slate-100 text-slate-600",
  published: "bg-success/10 text-success",
};

export function Badge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize", STATUS_TONES[status] ?? "bg-slate-100 text-slate-700")}>
      {label ?? status.replace("-", " ")}
    </span>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  loading,
  className,
  ...rest
}: React.ComponentProps<"button"> & { variant?: "primary" | "secondary" | "danger" | "ghost"; loading?: boolean }) {
  const styles = {
    primary: "bg-royal text-white hover:bg-royal-hover",
    secondary: "border border-line bg-white text-navy hover:border-royal hover:text-royal",
    danger: "bg-error text-white hover:bg-error/90",
    ghost: "text-body hover:bg-mist hover:text-navy",
  }[variant];
  return (
    <button
      type="button"
      disabled={loading || rest.disabled}
      className={cn(
        "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        styles,
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/* ---------- drawer ---------- */

export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-2xl bg-white p-0 shadow-2xl backdrop:bg-navy/50"
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-lg font-bold text-navy">{title}</h2>
            <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-muted hover:bg-mist hover:text-navy">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
          {footer && <div className="flex justify-end gap-3 border-t border-line bg-mist px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/* ---------- toasts ---------- */

type Toast = { id: number; tone: "success" | "error"; message: string };
const ToastCtx = createContext<(tone: Toast["tone"], message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((tone: Toast["tone"], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, tone, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed right-4 bottom-4 z-[100] flex flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "flex max-w-sm animate-[toast-in_0.35s_cubic-bezier(0.22,1,0.36,1)] items-start motion-reduce:animate-none gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-[0_18px_40px_-12px_rgba(23,28,43,0.45)]",
              t.tone === "success" ? "bg-navy" : "bg-error",
            )}
          >
            {t.tone === "success" ? <CheckCircle2 className="size-5 shrink-0 text-success" /> : <AlertCircle className="size-5 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ---------- session ---------- */

export type AdminUser = { id: string; name: string; email: string; role: "owner" | "editor" };
export const SessionCtx = createContext<AdminUser | null>(null);
export const useAdminUser = () => useContext(SessionCtx);
