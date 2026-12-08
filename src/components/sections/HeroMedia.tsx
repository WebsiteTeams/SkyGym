"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { SmartImage } from "@/components/common/SmartImage";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  src: string;
  alt: string;
  mirror?: boolean;
  /** Horizontal focal point used for the narrow phone crop, e.g. "58%". Defaults to centre. */
  focus?: string;
}

const INTERVAL = 7000;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Hero background carousel: slides crossfade with a slow zoom-out, while the whole stage
 * drifts and dims on scroll. Autoplay pauses on hover, when the tab is hidden, and for reduced motion.
 */
export function HeroMedia({ slides }: { slides: HeroSlide[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35]);
  const autoplay = !reduce && !paused && slides.length > 1;

  // Pause while the pointer is anywhere over the hero section (the image layer sits behind the text).
  useEffect(() => {
    const section = ref.current?.parentElement;
    if (!section) return;
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && setPaused(true);
    const leave = () => setPaused(false);
    section.addEventListener("pointerenter", enter);
    section.addEventListener("pointerleave", leave);
    return () => {
      section.removeEventListener("pointerenter", enter);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % slides.length);
    }, INTERVAL);
    return () => window.clearTimeout(id);
  }, [autoplay, index, slides.length]);

  const slide = slides[index];

  return (
    <>
      <div ref={ref} className="absolute inset-x-0 top-0 -z-20 h-[52%] overflow-hidden sm:inset-y-0 sm:h-auto">
        <motion.div className="absolute inset-x-0 -top-[6%] -bottom-[6%]" style={reduce ? undefined : { y, opacity }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={slide.src}
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
            >
              <motion.div
                className="relative h-full w-full"
                initial={reduce ? false : { scale: 1.16 }}
                animate={{ scale: 1 }}
                transition={{ duration: INTERVAL / 1000 + 1.5, ease: EASE }}
              >
                <SmartImage
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  style={{ "--focus": slide.focus ?? "50%" } as React.CSSProperties}
                  className={cn("object-cover object-[var(--focus)_center] opacity-90 sm:object-center", slide.mirror && "-scale-x-100")}
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {slides.length > 1 && (
        <div
          className="absolute bottom-[5.5rem] left-1/2 sm:bottom-28 z-10 flex -translate-x-1/2 items-center gap-3 short:right-6 short:left-auto short:translate-x-0 lg:top-1/2 lg:right-10 lg:bottom-auto lg:left-auto lg:translate-x-0 lg:-translate-y-1/2 lg:flex-col lg:items-end"
          role="group"
          aria-label="Hero images"
        >
          <span className="hidden font-display text-xs font-bold tracking-widest text-white/60 tabular-nums lg:block">
            {String(index + 1).padStart(2, "0")} <span className="text-white/30">/ {String(slides.length).padStart(2, "0")}</span>
          </span>
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              className="group relative py-2 lg:px-2 lg:py-0"
            >
              <span className="relative block h-[3px] w-10 overflow-hidden rounded-full bg-white/25 transition-all lg:h-10 lg:w-[3px] group-hover:bg-white/45">
                {i === index && (
                  <>
                    {/* horizontal fill (mobile) */}
                    <motion.span
                      key={`h-${index}-${autoplay}`}
                      className="absolute inset-0 origin-left rounded-full bg-white lg:hidden"
                      initial={{ scaleX: autoplay ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: autoplay ? INTERVAL / 1000 : 0, ease: "linear" }}
                    />
                    {/* vertical fill (desktop) */}
                    <motion.span
                      key={`v-${index}-${autoplay}`}
                      className="absolute inset-0 hidden origin-top rounded-full bg-white lg:block"
                      initial={{ scaleY: autoplay ? 0 : 1 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: autoplay ? INTERVAL / 1000 : 0, ease: "linear" }}
                    />
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
