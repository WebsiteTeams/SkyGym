"use client";

import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const INTERVAL = 5000;
const GAP = 24;
const SPRING = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;

/**
 * Centre-stage ("coverflow") carousel for membership plans. The active plan sits in the middle at full
 * size; neighbours are scaled down and dimmed. Auto-advances, and pauses on hover, focus, touch/drag,
 * when scrolled out of view, when the tab is hidden, and for reduced-motion users.
 */
export function PlanCarousel({ children, startIndex = 0, label = "Membership plans" }: { children: ReactNode; startIndex?: number; label?: string }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.35 });

  const [index, setIndex] = useState(Math.min(Math.max(startIndex, 0), count - 1));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(true);
  const [size, setSize] = useState({ view: 0, card: 0 });
  const x = useMotionValue(0);
  const dragged = useRef(false);

  // Measure the viewport and derive the card width per breakpoint.
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => {
      const view = el.clientWidth;
      const card = view < 640 ? view * 0.84 : view < 1024 ? Math.min(view * 0.58, 420) : Math.min(view * 0.34, 400);
      setSize({ view, card });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const offsetFor = useCallback((i: number) => (size.view - size.card) / 2 - i * (size.card + GAP), [size]);

  // Glide the track so the active card is centred.
  useEffect(() => {
    if (!size.card) return;
    const target = offsetFor(index);
    if (reduce) x.set(target);
    else {
      const controls = animate(x, target, SPRING);
      return () => controls.stop();
    }
  }, [index, size, offsetFor, reduce, x]);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  const playing = !reduce && !hovered && !focused && !dragging && inView && visible && count > 1;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(id);
  }, [playing, index, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    setDragging(false);
    const swipe = info.offset.x + info.velocity.x * 0.2;
    const threshold = size.card * 0.18;
    if (swipe < -threshold) go(index + 1);
    else if (swipe > threshold) go(index - 1);
    else if (!reduce) animate(x, offsetFor(index), SPRING);
  };

  if (count === 0) return null;

  const arrow =
    "inline-flex size-12 items-center justify-center rounded-full border border-line bg-white text-navy transition-all duration-300 hover:border-royal hover:bg-royal hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal";

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div ref={viewport} className="relative -mx-4 overflow-hidden px-0 py-8 sm:-mx-6 lg:mx-0">
        <motion.div
          className={cn("flex items-stretch", dragging ? "cursor-grabbing" : "cursor-grab")}
          style={{ x, gap: GAP }}
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: offsetFor(count - 1) - size.card * 0.3, right: offsetFor(0) + size.card * 0.3 }}
          dragElastic={0.12}
          dragMomentum={false}
          onPointerDownCapture={() => (dragged.current = false)}
          onDragStart={() => {
            dragged.current = true;
            setDragging(true);
          }}
          // A drag that ends over a button must not press it.
          onClickCapture={(e) => {
            if (dragged.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onDragEnd={onDragEnd}
          aria-live={playing ? "off" : "polite"}
        >
          {slides.map((slide, i) => {
            const active = i === index;
            const dist = Math.abs(i - index);
            return (
              <motion.div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                className={cn("relative shrink-0", !active && "cursor-pointer")}
                style={{ width: size.card || "84%" }}
                initial={false}
                animate={{
                  scale: active ? 1 : 0.88,
                  opacity: active ? 1 : dist === 1 ? 0.55 : 0.25,
                  filter: active ? "saturate(1)" : "saturate(0.6)",
                }}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                onClickCapture={(e) => {
                  // A click on a side card brings it to centre instead of activating its buttons.
                  if (!active) {
                    e.preventDefault();
                    e.stopPropagation();
                    go(i);
                  }
                }}
              >
                {/* Side cards are inert (not focusable/clickable inside); a click on them lands on this wrapper. */}
                <div
                  inert={!active || undefined}
                  className={cn("h-full transition-shadow duration-500", active ? "drop-shadow-[0_30px_40px_rgba(23,28,43,0.12)]" : "pointer-events-none")}
                >
                  {slide}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
        {/* soft edge fades on wider screens */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-mist to-transparent sm:block" aria-hidden />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-mist to-transparent sm:block" aria-hidden />
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
          <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous plan">
            <ArrowLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show plan ${i + 1}`}
                aria-current={i === index}
                className="group flex h-8 items-center"
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden rounded-full bg-navy/15 transition-all duration-500 ease-premium",
                    i === index ? "w-12" : "w-1.5 group-hover:bg-navy/35",
                  )}
                >
                  {i === index && (
                    <motion.span
                      key={`${index}-${playing}`}
                      className="absolute inset-0 origin-left rounded-full bg-royal"
                      initial={{ scaleX: playing ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: playing ? INTERVAL / 1000 : 0, ease: "linear" }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next plan">
            <ArrowRight className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
