"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

const SOFT = { stiffness: 120, damping: 30, mass: 0.4 };

/**
 * A full-bleed section that arrives as a floating rounded card and opens out to the edges as it scrolls in.
 * Mouse users also get a soft spotlight that follows the pointer across it.
 */
export function PortalSection({ children, className, id, label }: { children: ReactNode; className?: string; id?: string; label?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.12"] });
  const p = useSpring(scrollYProgress, SOFT);
  // The side inset stays inside the page gutter at every width, so text is never cut while opening.
  const side = useTransform(p, [0, 1], [22, 0]);
  const cap = useTransform(p, [0, 1], [40, 0]);
  const radius = useTransform(p, [0, 1], [56, 0]);
  const clipPath = useMotionTemplate`inset(${cap}px min(${side}px, 3.6vw) 0px min(${side}px, 3.6vw) round ${radius}px ${radius}px 0px 0px)`;

  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const glowX = useSpring(x, { stiffness: 90, damping: 22 });
  const glowY = useSpring(y, { stiffness: 90, damping: 22 });
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX}px ${glowY}px, rgba(120,150,255,0.2), transparent 70%)`;

  return (
    <motion.section
      ref={ref}
      id={id}
      aria-label={label}
      className={cn("relative isolate overflow-hidden", className)}
      style={reduce ? undefined : { clipPath }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
    >
      {!reduce && <motion.span aria-hidden className="pointer-events-none absolute inset-0 -z-[5] hidden [@media(pointer:fine)]:block" style={{ backgroundImage: glow }} />}
      {children}
    </motion.section>
  );
}
