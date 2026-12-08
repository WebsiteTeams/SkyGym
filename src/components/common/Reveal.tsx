"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { useIntroReady } from "@/hooks/useIntroReady";

/** Fade-up with a soft blur-to-sharp settle when scrolled into view. Disabled for reduced-motion users. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 28,
  afterIntro = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  /** Hold the entrance until the splash screen lifts. */
  afterIntro?: boolean;
}) {
  const reduce = useReducedMotion();
  const ready = useIntroReady() || !afterIntro;
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={ready ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
