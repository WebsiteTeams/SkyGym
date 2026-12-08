"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { mainNav } from "@/config/site";
import { cn, phoneDigits } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";
import { ButtonLink } from "@/components/common/Button";
import { ScrollBarbell } from "./ScrollBarbell";

export function Navbar({ logo, businessName, phone }: { logo?: string; businessName: string; phone?: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating (routes stay mounted with cacheComponents).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-premium",
        solid ? "bg-white/95 shadow-[0_1px_0_0_var(--color-line),0_12px_32px_-16px_rgba(23,28,43,0.18)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <nav className="container-x flex h-20 items-center justify-between gap-6" aria-label="Main">
        <Logo light={!solid} logo={logo} name={businessName} />

        <ul className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
          {mainNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onMouseEnter={() => setHovered(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative isolate rounded-md px-3.5 py-2 text-[15px] font-medium transition-colors",
                  solid ? "text-navy hover:text-royal" : "text-white/85 hover:text-white",
                  isActive(item.href) && (solid ? "text-royal" : "text-white"),
                )}
              >
                {hovered === item.href && (
                  <motion.span
                    layoutId="nav-hover"
                    className={cn("absolute inset-0 -z-10 rounded-md", solid ? "bg-ice" : "bg-white/10")}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {item.label}
                {isActive(item.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className={cn("absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full", solid ? "bg-royal" : "bg-white")}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {phone && (
            <a
              href={`tel:+${phoneDigits(phone)}`}
              className={cn("hidden items-center gap-2 text-sm font-semibold xl:flex", solid ? "text-navy" : "text-white")}
            >
              <Phone className="size-4 text-royal" aria-hidden /> {phone}
            </a>
          )}
          <span className="hidden sm:block">
            <ButtonLink href="/contact#enquire" size="sm">
              Join Now
            </ButtonLink>
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-lg lg:hidden",
              solid ? "text-navy hover:bg-ice" : "text-white hover:bg-white/10",
            )}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {!reduce && (
        <>
          {/* tablets and desktop: a slim progress line */}
          <motion.div
            aria-hidden
            className={cn("absolute inset-x-0 bottom-0 hidden h-[2px] origin-left bg-royal transition-opacity md:block short:hidden", solid ? "opacity-100" : "opacity-0")}
            style={{ scaleX: progress }}
          />
          {/* phones, upright or sideways: the loading barbell */}
          <ScrollBarbell progress={progress} visible={scrolled && !open} className="md:hidden short:flex" />
        </>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "calc(100dvh - 5rem)" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-y-auto border-t border-line bg-white lg:hidden"
          >
            <div className="container-x flex min-h-full flex-col py-6">
              <ul className="flex flex-col">
                {[...mainNav, { label: "Programs", href: "/programs" }, { label: "Blog", href: "/blog" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i + 0.1 }}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between border-b border-line py-4 font-display text-2xl font-bold",
                        isActive(item.href) ? "text-royal" : "text-navy",
                      )}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto grid gap-3 pt-8">
                <ButtonLink href="/contact#enquire" size="lg" arrow>
                  Join Now
                </ButtonLink>
                <ButtonLink href="/book-trial" size="lg" variant="outline">
                  Book a Free Trial
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
