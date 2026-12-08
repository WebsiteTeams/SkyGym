"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Horizontal carousel built on native scroll-snap (smooth swipe on touch, scrollbar-free),
 * with mouse drag, arrow buttons, a live progress bar, keyboard arrows and staggered entrance.
 */
export function Carousel({
  children,
  label,
  itemClassName = "w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]",
  dark = false,
}: {
  children: ReactNode;
  label: string;
  itemClassName?: string;
  dark?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [edges, setEdges] = useState({ start: true, end: false });
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: 0 });
  const progress = useSpring(useMotionValue(0), { stiffness: 200, damping: 30 });
  const items = Children.toArray(children);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    progress.set(max > 0 ? el.scrollLeft / max : 1);
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
  }, [progress]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>("[data-slide]");
    const amount = first ? first.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: reduce ? "auto" : "smooth" });
  };

  // Mouse drag-to-scroll (touch already scrolls natively).
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    // Stop the browser from starting a text selection / native image drag while we drag-scroll.
    e.preventDefault();
    drag.current = { active: true, startX: e.clientX, startLeft: track.current.scrollLeft, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || !track.current) return;
    d.moved = e.clientX - d.startX;
    if (Math.abs(d.moved) > 4 && !dragging) setDragging(true);
    track.current.scrollLeft = d.startLeft - d.moved;
  };
  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
  };

  const btn = cn(
    "inline-flex size-12 items-center justify-center rounded-full border transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-30",
    dark ? "border-white/25 text-white enabled:hover:border-white enabled:hover:bg-white enabled:hover:text-navy" : "border-line bg-white text-navy enabled:hover:border-royal enabled:hover:bg-royal enabled:hover:text-white",
  );

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        // Swallow the click that ends a drag so cards don't open accidentally.
        onClickCapture={(e) => {
          if (Math.abs(drag.current.moved) > 6) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = 0;
          }
        }}
        className={cn(
          "-mx-4 flex scroll-px-4 gap-6 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden",
          "focus-visible:outline-none",
          dragging ? "cursor-grabbing snap-none select-none" : "cursor-grab snap-x snap-mandatory",
        )}
      >
        {items.map((child, i) => (
          <motion.div
            key={i}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            className={cn("shrink-0 snap-start", itemClassName)}
            initial={reduce ? false : { opacity: 0, x: 80 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px -40px" }}
            transition={{ duration: 0.9, delay: Math.min(i, 4) * 0.09, ease: [0.22, 1, 0.36, 1] }}
          >
            {child}
          </motion.div>
        ))}
      </div>

      <div className="mt-10 flex items-center gap-6">
        <div className={cn("relative h-[2px] flex-1 overflow-hidden rounded-full", dark ? "bg-white/15" : "bg-line")}>
          <motion.span className={cn("absolute inset-0 origin-left rounded-full", dark ? "bg-white" : "bg-royal")} style={{ scaleX: progress }} />
        </div>
        <div className="flex gap-3">
          <button type="button" className={btn} onClick={() => step(-1)} disabled={edges.start} aria-label="Previous slides">
            <ArrowLeft className="size-5" />
          </button>
          <button type="button" className={btn} onClick={() => step(1)} disabled={edges.end} aria-label="Next slides">
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
