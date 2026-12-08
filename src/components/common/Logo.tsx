import Link from "next/link";
import { cn } from "@/lib/utils";
import { SmartImage } from "./SmartImage";

/** Wordmark logo. Uses an uploaded logo image when one is set in Settings. */
export function Logo({ light = false, logo, name = "SKY Gym & Fitness Center", className }: { light?: boolean; logo?: string; name?: string; className?: string }) {
  return (
    <Link href="/" aria-label={`${name} — home`} className={cn("flex items-center gap-3", className)}>
      {logo ? (
        <SmartImage src={logo} alt={name} width={160} height={48} className="h-10 w-auto object-contain" priority />
      ) : (
        <>
          <span className="relative inline-flex size-10 items-center justify-center rounded-lg bg-royal">
            <svg viewBox="0 0 32 32" className="size-6 text-white" aria-hidden>
              <path d="M4 22 13 9l5 7 3-4 7 10z" fill="currentColor" opacity=".35" />
              <path d="M4 24h24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M9 20 15.5 11l4 5.5 2.5-3.2L27 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className={cn("font-display text-xl font-extrabold tracking-tight", light ? "text-white" : "text-navy")}>SKY GYM</span>
            <span className={cn("mt-1 text-[10px] font-semibold uppercase tracking-[0.24em]", light ? "text-white/70" : "text-muted")}>
              & Fitness Center
            </span>
          </span>
        </>
      )}
    </Link>
  );
}
