"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SmartImage } from "@/components/common/SmartImage";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types";

export function GalleryGrid({ items, limit, showFilters = true }: { items: GalleryItem[]; limit?: number; showFilters?: boolean }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const [active, setActive] = useState("All");
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  const filtered = useMemo(() => {
    const list = active === "All" ? items : items.filter((i) => i.category === active);
    return limit ? list.slice(0, limit) : list;
  }, [items, active, limit]);

  const current = index !== null ? filtered[index] : null;
  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i === null ? i : (i + dir + filtered.length) % filtered.length)), [filtered.length]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  return (
    <div>
      {showFilters && categories.length > 2 && (
        <div role="tablist" aria-label="Filter gallery" className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={active === c}
              onClick={() => setActive(c)}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors",
                active === c ? "border-royal bg-royal text-white" : "border-line bg-white text-navy hover:border-royal hover:text-royal",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <motion.ul layout className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, i) => (
            <motion.li
              key={item.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 70, rotate: i % 2 ? 2.5 : -2.5, clipPath: "inset(24% 18% 24% 18% round 48px)" }}
              whileInView={{ opacity: 1, scale: 1, y: 0, rotate: 0, clipPath: "inset(0% 0% 0% 0% round 12px)" }}
              viewport={{ once: true, margin: "-40px" }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 1.15, delay: (i % 5) * 0.11, ease: [0.22, 1, 0.36, 1] }}
              className={cn(i % 5 === 0 && "lg:col-span-2 lg:row-span-2")}
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-mist"
                aria-label={`View image: ${item.title}`}
              >
                <SmartImage
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes={i % 5 === 0 ? "(min-width: 1024px) 50vw, 50vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-navy/80 via-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="text-left text-sm font-semibold text-white">{item.title}</span>
                  <Expand className="size-5 text-white" aria-hidden />
                </span>
                {item.afterImage && (
                  <span className="absolute top-3 left-3 rounded-full bg-royal px-2.5 py-1 text-[11px] font-semibold text-white">Before & After</span>
                )}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onClick={(e) => e.target === dialogRef.current && setIndex(null)}
        aria-label={current?.title ?? "Image viewer"}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-navy/95 p-0 backdrop:bg-navy/90"
      >
        {current && (
          <div className="relative flex h-full flex-col items-center justify-center px-4 py-16 sm:px-20">
            <button onClick={() => setIndex(null)} aria-label="Close" className="absolute top-4 right-4 rounded-full p-3 text-white hover:bg-white/10">
              <X className="size-6" />
            </button>
            {filtered.length > 1 && (
              <>
                <button onClick={() => go(-1)} aria-label="Previous image" className="absolute left-2 rounded-full p-3 text-white hover:bg-white/10 sm:left-6">
                  <ChevronLeft className="size-8" />
                </button>
                <button onClick={() => go(1)} aria-label="Next image" className="absolute right-2 rounded-full p-3 text-white hover:bg-white/10 sm:right-6">
                  <ChevronRight className="size-8" />
                </button>
              </>
            )}
            <div className={cn("grid w-full max-w-6xl flex-1 gap-3", current.afterImage && "sm:grid-cols-2")}>
              <figure className="relative min-h-0">
                <SmartImage src={current.image} alt={current.alt} fill sizes="90vw" className="object-contain" />
                {current.afterImage && <figcaption className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy">Before</figcaption>}
              </figure>
              {current.afterImage && (
                <figure className="relative min-h-0">
                  <SmartImage src={current.afterImage} alt={`${current.alt} — after`} fill sizes="45vw" className="object-contain" />
                  <figcaption className="absolute top-3 left-3 rounded-full bg-royal px-3 py-1 text-xs font-semibold text-white">After</figcaption>
                </figure>
              )}
            </div>
            <p className="mt-4 text-center text-white">
              <span className="font-semibold">{current.title}</span>
              <span className="ml-3 text-sm text-white/60">
                {index! + 1} / {filtered.length}
              </span>
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
}
