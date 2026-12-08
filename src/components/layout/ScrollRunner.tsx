"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { Runner } from "./Runner";

const QUERY = "(min-width: 768px) and (pointer: fine)";
/** Height of the treadmill badge in pixels. */
const THUMB = 66;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

function useDesktopPointer() {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/**
 * Desktop scroll handle: a small runner on a treadmill that travels down the right edge as the page scrolls
 * and can be dragged. Wheel, keyboard and trackpad scrolling stay native.
 * Phones and touch devices keep their own scrollbar.
 */
export function ScrollRunner() {
  const enabled = useDesktopPointer();
  const reduce = useReducedMotion();
  const lane = useRef<HTMLDivElement>(null);
  const grab = useRef(THUMB / 2);
  const [scrollable, setScrollable] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { scrollYProgress } = useScroll();
  const eased = useSpring(scrollYProgress, { stiffness: 420, damping: 42, mass: 0.35 });
  const position = reduce ? scrollYProgress : eased;
  const top = useTransform(position, (p) => `calc((100% - ${THUMB}px) * ${clamp(p)})`);

  useEffect(() => {
    const measure = () => setScrollable(maxScroll() > 4);
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (!enabled || !scrollable) return null;

  return (
    <>
      {/* the native bar is hidden only while the runner is actually on screen */}
      <style>{`html{scrollbar-width:none}html::-webkit-scrollbar{display:none!important}`}</style>
      {/* invisible lane: only the runner itself takes pointer input */}
      <div ref={lane} aria-hidden className="pointer-events-none fixed top-24 right-1.5 bottom-24 z-40 w-12 select-none">
        <motion.div
          data-scroll-runner
          className={cn("pointer-events-auto absolute inset-x-0 touch-none", dragging ? "cursor-grabbing" : "cursor-grab")}
          style={{ top, height: THUMB }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            grab.current = e.clientY - e.currentTarget.getBoundingClientRect().top;
            setDragging(true);
          }}
          onPointerMove={(e) => {
            const rect = lane.current?.getBoundingClientRect();
            if (!dragging || !rect) return;
            window.scrollTo({ top: clamp((e.clientY - rect.top - grab.current) / (rect.height - THUMB)) * maxScroll(), behavior: "instant" });
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onLostPointerCapture={() => setDragging(false)}
        >
          <div
            className={cn(
              "flex h-full items-center justify-center rounded-2xl bg-[linear-gradient(160deg,#1b2547,#080c19_70%)] shadow-[0_8px_20px_-8px_rgb(5_8_20/0.65),inset_0_1px_0_rgb(255_255_255/0.18)] ring-1 ring-[#8fa6ff]/45 transition-transform duration-300 ease-premium motion-reduce:transition-none",
              dragging ? "scale-110" : "hover:scale-105",
            )}
          >
            <Runner className="h-[60px] w-[42px]" />
          </div>
        </motion.div>
      </div>
    </>
  );
}
