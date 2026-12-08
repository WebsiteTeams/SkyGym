"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { Runner } from "./Runner";

/** Phone scroll indicator: a fine progress line with a treadmill runner riding its leading edge. */
export function ScrollBarbell({ progress, visible, className }: { progress: MotionValue<number>; visible: boolean; className?: string }) {
  // Moving left and shifting back by the same percentage keeps the badge fully on screen at both ends.
  const left = useTransform(progress, (p) => `${Math.min(1, Math.max(0, p)) * 100}%`);
  const x = useTransform(progress, (p) => `${Math.min(1, Math.max(0, p)) * -100}%`);

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-300", visible ? "opacity-100" : "opacity-0", className)}>
      <motion.span className="absolute inset-0 origin-left bg-gradient-to-r from-[#122b99] via-royal to-[#7d97ff]" style={{ scaleX: progress }} />
      <div className="absolute inset-x-2 top-1/2">
        <motion.span
          className="absolute flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#0b1020] shadow-[0_6px_14px_-4px_rgba(32,72,245,0.55)] ring-1 ring-white/80"
          style={{ left, x }}
        >
          {/* The runner is drawn heading down, so a quarter turn points it left to right along the line. */}
          <span className="flex -rotate-90">
            <Runner className="h-[30px] w-[22px]" />
          </span>
        </motion.span>
      </div>
    </div>
  );
}
