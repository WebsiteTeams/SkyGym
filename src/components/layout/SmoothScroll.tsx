"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** True while the menu, splash screen or another overlay has locked page scrolling. */
const locked = () => document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden";

/**
 * Eases mouse-wheel and trackpad scrolling on the public website. Touch scrolling stays native,
 * and visitors who prefer reduced motion get the browser's normal scrolling.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const stop = () => {
      lenis.current?.destroy();
      lenis.current = null;
      root.style.scrollBehavior = "";
    };
    const apply = () => {
      stop();
      if (reduced.matches) return;
      // CSS smooth scrolling would fight the eased frames.
      root.style.scrollBehavior = "auto";
      lenis.current = new Lenis({
        autoRaf: true,
        lerp: 0.075, // lower is softer
        wheelMultiplier: 0.8, // slightly less distance per notch
        anchors: { offset: -80 },
        allowNestedScroll: true,
        prevent: (node) => node.tagName === "DIALOG",
        virtualScroll: () => !locked(),
      });
    };
    apply();
    reduced.addEventListener("change", apply);
    return () => {
      reduced.removeEventListener("change", apply);
      stop();
    };
  }, []);

  // Drop any leftover glide when the page changes.
  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true });
  }, [pathname]);

  return null;
}
