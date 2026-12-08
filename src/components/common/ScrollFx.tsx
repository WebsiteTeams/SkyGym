"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { cn } from "@/lib/utils";

const SOFT = { stiffness: 110, damping: 28, mass: 0.4 };

/** Smoothed page scroll speed in pixels per second (negative when scrolling up). */
function useScrollSpeed() {
  const { scrollY } = useScroll();
  return useSpring(useVelocity(scrollY), { stiffness: 220, damping: 46 });
}

/** The hero sinks back into depth as the page moves on: it lags behind, shrinks, tips away and dims. */
export function DepthExit({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, SOFT);
  const y = useTransform(p, [0, 1], [0, 220]);
  const scale = useTransform(p, [0, 1], [1, 0.84]);
  const rotateX = useTransform(p, [0, 1], [0, 18]);
  const opacity = useTransform(p, [0, 0.75], [1, 0]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduce ? undefined : { y, scale, rotateX, opacity, transformPerspective: 1100, transformOrigin: "left center" }}>{children}</motion.div>
    </div>
  );
}

/** Content swings up out of the floor in 3D, tied to the scroll position so it can be scrubbed both ways. */
export function Rise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.5"] });
  const p = useSpring(scrollYProgress, SOFT);
  const rotateX = useTransform(p, [0, 1], [28, 0]);
  const scale = useTransform(p, [0, 1], [0.86, 1]);
  const y = useTransform(p, [0, 1], [90, 0]);
  const opacity = useTransform(p, [0, 0.55], [0.15, 1]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="h-full" style={reduce ? undefined : { rotateX, scale, y, opacity, transformPerspective: 1400, transformOrigin: "50% 0%" }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Endless ticker that drifts on its own, surges and leans with scroll speed, and reverses when scrolling up. */
export function VelocityMarquee({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const speed = useScrollSpeed();
  const offset = useMotionValue(0);
  const direction = useRef(-1);
  const [paused, setPaused] = useState(false);
  // two identical copies, so wrapping at -50% is seamless
  const x = useTransform(offset, (v) => `${(((v % 50) - 50) % 50).toFixed(3)}%`);
  const skewX = useTransform(speed, [-3000, 0, 3000], [9, 0, -9]);

  useAnimationFrame((_, delta) => {
    if (reduce || paused) return;
    const v = speed.get();
    if (Math.abs(v) > 40) direction.current = v > 0 ? -1 : 1;
    const boost = 1 + Math.min(7, Math.abs(v) / 220);
    offset.set(offset.get() + direction.current * boost * 1.1 * (Math.min(delta, 64) / 1000));
  });

  return (
    <div className={cn("overflow-hidden", className)} onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <motion.div className="flex w-max" style={reduce ? undefined : { x, skewX }}>
        {children}
        {children}
      </motion.div>
    </div>
  );
}

function KineticRow({ words, from, to, outline }: { words: string; from: string; to: string; outline?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, SOFT);
  const x = useTransform(p, [0, 1], [from, to]);
  const speed = useScrollSpeed();
  const skewX = useTransform(speed, [-3000, 0, 3000], [12, 0, -12]);
  return (
    <div ref={ref}>
      <motion.p
        className={cn(
          "w-max font-display text-[clamp(3.5rem,13vw,12rem)] leading-[0.95] font-extrabold tracking-tight whitespace-nowrap uppercase",
          outline ? "text-[#0b1026] [paint-order:stroke_fill] [-webkit-text-stroke:4px_#5b7cff]" : "text-white",
        )}
        style={reduce ? undefined : { x, skewX }}
      >
        {words}
      </motion.p>
    </div>
  );
}

/** Two rows of oversized type that slide past each other as the page scrolls. */
export function KineticType({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="relative overflow-hidden bg-[#07090f] py-14 sm:py-20" aria-label={`${top} ${bottom}`} role="img">
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-royal/30 blur-[130px]" aria-hidden />
      <div className="relative -rotate-3 space-y-2" aria-hidden>
        <KineticRow words={`${top} · ${top}`} from="2%" to="-42%" />
        <KineticRow words={`${bottom} · ${bottom}`} from="-42%" to="2%" outline />
      </div>
    </div>
  );
}
