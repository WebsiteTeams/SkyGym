"use client";

import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const word: Variants = {
  hidden: { y: "115%", rotate: 7, opacity: 0 },
  show: (i: number) => ({ y: "0%", rotate: 0, opacity: 1, transition: { duration: 1, ease: EASE, delay: 0.12 + i * 0.055 } }),
};
const eyebrowLine: Variants = {
  hidden: { clipPath: "inset(0% 100% 0% 0%)", x: -16 },
  show: { clipPath: "inset(0% 0% 0% 0%)", x: 0, transition: { duration: 0.9, ease: EASE } },
};
const soft: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
  show: (delay: number) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.95, ease: EASE, delay } }),
};

/** Wraps every word in its own mask so headings rise word by word, keeping any inner accent spans. */
function splitWords(node: ReactNode, count: { n: number }): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string") {
      return child.split(/(\s+)/).map((part, i) => {
        if (!part.trim()) return part;
        return (
          <span key={i} className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span className="inline-block origin-bottom-left" variants={word} custom={count.n++}>
              {part}
            </motion.span>
          </span>
        );
      });
    }
    if (isValidElement(child)) {
      const element = child as ReactElement<{ children?: ReactNode }>;
      if (element.type === Fragment || element.props.children !== undefined) {
        return cloneElement(element, undefined, splitWords(element.props.children, count));
      }
    }
    return child;
  });
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  dark = false,
  action,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  dark?: boolean;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  const reduce = useReducedMotion();
  const centered = align === "center";
  const count = { n: 0 };
  const heading = reduce ? title : splitWords(title, count);
  const afterTitle = 0.3 + count.n * 0.04;

  return (
    <motion.div
      className={cn("mb-12 flex flex-col gap-6 lg:mb-16", centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        {eyebrow && (
          <motion.p variants={eyebrowLine} className={cn("eyebrow mb-4", dark && "text-white/80 before:bg-white/60", centered && "justify-center")}>
            {eyebrow}
          </motion.p>
        )}
        <Tag className={cn("heading-lg", dark && "text-white")}>{heading}</Tag>
        {intro && (
          <motion.p variants={soft} custom={afterTitle} className={cn("lead mt-5", dark && "text-white/70")}>
            {intro}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div variants={soft} custom={afterTitle + 0.12} className="shrink-0">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}
