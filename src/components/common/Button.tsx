import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "light" | "outline-light" | "dark" | "ghost";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-lg font-sans font-semibold tracking-wide transition-all duration-300 ease-premium whitespace-nowrap disabled:pointer-events-none disabled:opacity-60 select-none";

const variants: Record<Variant, string> = {
  primary:
    "relative overflow-hidden bg-royal text-white shadow-[0_8px_24px_-8px_rgba(32,72,245,0.55)] hover:bg-royal-hover hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-10px_rgba(32,72,245,0.7)] before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-1/3 before:-translate-x-[150%] before:skew-x-[-20deg] before:bg-white/25 before:transition-transform before:duration-700 before:ease-premium hover:before:translate-x-[400%]",
  outline: "border border-navy/15 bg-white text-navy hover:border-royal hover:text-royal",
  light: "bg-white text-navy hover:bg-ice",
  "outline-light": "border border-white/40 text-white hover:bg-white hover:text-navy",
  dark: "bg-navy text-white hover:bg-black",
  ghost: "text-royal hover:text-royal-hover px-0",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-[15px]",
  lg: "h-14 px-8 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], variant === "ghost" ? "h-auto" : sizes[size], className);
}

function Arrow() {
  return <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.25} />;
}

interface Common {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

export function ButtonLink({ href, variant, size, arrow, children, className, ...rest }: Common & Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

export function Button({ variant, size, arrow, children, className, type = "button", ...rest }: Common & Omit<ComponentProps<"button">, "className">) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}
