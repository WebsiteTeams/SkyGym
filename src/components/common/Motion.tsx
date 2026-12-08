"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIntroReady } from "@/hooks/useIntroReady";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Word-by-word masked reveal for headlines. Each line can carry its own className
 * (e.g. the accent-coloured second sentence of the hero).
 */
export function TextReveal({
  lines,
  as: Tag = "h1",
  className,
  delay = 0,
  inView = false,
  afterIntro = false,
}: {
  lines: { text: string; className?: string }[];
  as?: "h1" | "h2";
  className?: string;
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  /** Hold the entrance until the splash screen lifts. */
  afterIntro?: boolean;
}) {
  const reduce = useReducedMotion();
  const ready = useIntroReady() || !afterIntro;
  let i = 0;
  const trigger = inView
    ? { whileInView: "show", viewport: { once: true, margin: "-60px" } }
    : { animate: ready ? "show" : "hidden" };

  return (
    <Tag className={className}>
      <motion.span className="block" initial={reduce ? false : "hidden"} {...trigger}>
        {lines.map((line, li) => (
          <span key={li} className={cn("block", line.className)}>
            {line.text.split(" ").map((word, wi, words) => {
              const idx = i++;
              return (
                <Fragment key={wi}>
                  <span className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                    <motion.span
                      className="inline-block"
                      variants={{
                        hidden: { y: "110%", rotate: 4 },
                        show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE, delay: delay + idx * 0.06 } },
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {/* the space must sit outside the inline-block mask or it collapses */}
                  {wi < words.length - 1 && " "}
                </Fragment>
              );
            })}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Moves its children vertically at a different speed while the section scrolls past. */
export function Parallax({ children, className, offset = 60 }: { children: ReactNode; className?: string; offset?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="relative h-full w-full" style={reduce ? undefined : { y }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Slow "Ken Burns" settle: the image starts slightly enlarged and eases to rest. */
export function KenBurns({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { scale: 1.12 }}
      animate={{ scale: 1 }}
      transition={{ duration: 2.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Container + item pair for staggered grid entrances. */
export function Stagger({ children, className, gap = 0.08 }: { children: ReactNode; className?: string; gap?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 32, filter: "blur(6px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FADE                                                                       */
/* -------------------------------------------------------------------------- */

const FADE_OFFSET = { up: { y: 36 }, down: { y: -36 }, left: { x: 48 }, right: { x: -48 }, none: {} } as const;

/** Directional fade: "left" enters from the right edge moving left, "right" from the left edge, etc. */
export function Fade({
  children,
  className,
  from = "up",
  delay = 0,
  duration = 0.9,
}: {
  children: ReactNode;
  className?: string;
  from?: keyof typeof FADE_OFFSET;
  delay?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...FADE_OFFSET[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FLIP                                                                       */
/* -------------------------------------------------------------------------- */

/** 3D flip-in entrance as the element scrolls into view (cards swing in on their vertical axis). */
export function FlipIn({ children, className, delay = 0, axis = "y" }: { children: ReactNode; className?: string; delay?: number; axis?: "x" | "y" }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const rotate = axis === "y" ? { rotateY: -75 } : { rotateX: 70 };
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1400, transformOrigin: axis === "y" ? "left center" : "center top" }}
      initial={{ opacity: 0, ...rotate }}
      whileInView={{ opacity: 1, rotateX: 0, rotateY: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Two-sided card that turns over in 3D: on hover for mouse users, on tap/Enter for touch and keyboard.
 * Both faces stay in the DOM (stacked in one grid cell), so all text remains readable by screen readers.
 */
export function FlipCard({ front, back, className, label }: { front: ReactNode; back: ReactNode; className?: string; label: string }) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const pointerType = useRef<string>("");

  if (reduce) {
    return (
      <div className={className}>
        {front}
        {back}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${label} — show ${flipped ? "summary" : "details"}`}
      className={cn("group/flip cursor-pointer [perspective:1400px] focus-visible:outline-none", className)}
      // Mouse: flip while hovered. Touch/pen: tap toggles (their synthetic hover is ignored).
      onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType;
      }}
      onClick={() => {
        if (pointerType.current !== "mouse") setFlipped((f) => !f);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
    >
      <motion.div
        className="grid h-full [transform-style:preserve-3d] group-focus-visible/flip:ring-2 group-focus-visible/flip:ring-royal group-focus-visible/flip:ring-offset-4"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <div className="[grid-area:1/1] [backface-visibility:hidden]">{front}</div>
        <div className="[grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]">{back}</div>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  SCROLL-LINKED                                                              */
/* -------------------------------------------------------------------------- */

function HighlightWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{" "}
    </>
  );
}

/** Statement text whose words light up one by one, tied to scroll position. */
export function ScrollHighlight({ text, className, accent = [] }: { text: string; className?: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => {
        const start = i / words.length;
        const isAccent = accent.some((a) => w.toLowerCase().startsWith(a.toLowerCase()));
        return (
          <span key={i} className={isAccent ? "text-royal" : undefined}>
            <HighlightWord word={w} progress={scrollYProgress} range={[start, start + 1 / words.length]} />
          </span>
        );
      })}
    </p>
  );
}

/** Image "unveil": the frame opens from an inset and the photo settles from a zoom, tied to scroll. */
export function ScrollUnveil({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const clipPath = useTransform(inset, (v) => `inset(${v}% ${v}% ${v}% ${v}% round 16px)`);
  const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="relative h-full w-full overflow-hidden rounded-2xl" style={reduce ? undefined : { clipPath }}>
        <motion.div className="relative h-full w-full" style={reduce ? undefined : { scale }}>
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  POINTER-REACTIVE                                                           */
/* -------------------------------------------------------------------------- */

const SPRING = { stiffness: 220, damping: 18, mass: 0.4 };

/** Gently pulls its child toward the cursor (mouse only) and springs back on leave. */
export function Magnetic({ children, strength = 0.3, className }: { children: ReactNode; strength?: number; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={cn("inline-flex", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** 3D tilt that follows the pointer, with a soft light glare (mouse only). */
export function Tilt({ children, className, max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useTransform([glareX, glareY], ([gx, gy]) => `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.22), transparent 55%)`);
  const glareOpacity = useSpring(0, SPRING);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={cn("relative h-full", className)}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        glareOpacity.set(1);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
        glareOpacity.set(0);
      }}
    >
      {children}
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl" style={{ backgroundImage: glare, opacity: glareOpacity }} />
    </motion.div>
  );
}
