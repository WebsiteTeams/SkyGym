"use client";

import { useEffect, useId, useRef } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "framer-motion";

/** Pixels of scrolling that make one full stride (two steps). */
const STRIDE = 440;
/** Pixels of continuous movement needed before the runner changes direction. */
const TURN = 120;
/** How long after wheel, key or touch input its direction still applies, covering momentum and snapping. */
const INPUT_MEMORY = 1500;

type Point = [number, number];

const f = (n: number) => n.toFixed(2);
const line = (a: Point, b: Point) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * One moment of the running cycle seen from above, travelling towards +y.
 * `effort` runs from 0 (standing) to 1 (sprinting).
 */
function pose(phase: number, effort: number) {
  const swing = Math.sin(phase);
  const twist = swing * 2.4 * effort;
  const chest = 31 + 2 * effort;
  const left: Point = [15.5, chest - twist];
  const right: Point = [32.5, chest + twist];
  const hipY = 29;

  const leg = (side: -1 | 1, stance: number) => {
    const reach = -side * swing * effort;
    const lift = Math.max(0, -side * Math.cos(phase)) * effort; // foot in the air while swinging through
    const hip: Point = [24 + side * 3.8, hipY];
    const foot: Point = [24 + side * (4.6 - 0.6 * effort), hipY + reach * 18 + stance * (1 - effort)];
    const knee: Point = [24 + side * 5.2, hipY + reach * 9 + lift * 5];
    const size = 1 + lift * 0.16; // nearer the viewer, so slightly larger
    return {
      thigh: line(hip, knee),
      calf: line(knee, foot),
      shoe: { x: foot[0], y: foot[1] + 1, size },
    };
  };

  // arms swing opposite to the leg on the same side
  const arm = (shoulder: Point, side: -1 | 1) => {
    const reach = side * swing * effort;
    const elbow: Point = [shoulder[0] + side * 5, shoulder[1] - 1.5 + reach * 7.5 - effort];
    const hand: Point = [shoulder[0] + side * (4.6 - 2.4 * effort), shoulder[1] + 2.5 + reach * 14 + 2 * effort];
    return { upper: line(shoulder, elbow), lower: line(elbow, mix(elbow, hand, 0.92)), hand };
  };

  // back of a vest: broad across the shoulders, narrowing to the waist
  const torso = [
    `M${f(left[0])} ${f(left[1] - 1)}`,
    `C${f(left[0] + 1)} ${f(left[1] + 5.4)} ${f(right[0] - 1)} ${f(right[1] + 5.4)} ${f(right[0])} ${f(right[1] - 1)}`,
    `C${f(right[0] + 0.5)} ${f(right[1] - 5)} 29.5 ${f(hipY - 2)} 28.6 ${f(hipY - 3.2)}`,
    `Q24 ${f(hipY - 5)} 19.4 ${f(hipY - 3.2)}`,
    `C18.5 ${f(hipY - 2)} ${f(left[0] - 0.5)} ${f(left[1] - 5)} ${f(left[0])} ${f(left[1] - 1)}Z`,
  ].join(" ");

  return {
    torso,
    spine: `M24 ${f(hipY - 3)}Q${f(24 + twist * 0.3)} ${f((hipY + chest) / 2)} 24 ${f(chest)}`,
    left,
    right,
    chest,
    head: chest + 1 + 3.4 * effort,
    leftLeg: leg(-1, 4),
    rightLeg: leg(1, 1.5),
    leftArm: arm(left, -1),
    rightArm: arm(right, 1),
  };
}

type Frame = ReturnType<typeof pose>;

/** Follows page scrolling: distance drives the stride, speed drives the effort, input drives the heading. */
function useRunnerMotion() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const distance = useMotionValue(0);
  const facing = useMotionValue(1);
  const lastY = useRef<number | null>(null);
  const travel = useRef(0);
  const intent = useRef({ direction: 1, at: -Infinity });

  // The visitor's own input says which way they are heading. Section snapping can pull the page back
  // a little afterwards, which must not make the runner turn around.
  useEffect(() => {
    let touchY = 0;
    const head = (direction: number) => {
      intent.current = { direction, at: performance.now() };
    };
    const onWheel = (e: WheelEvent) => e.deltaY !== 0 && head(Math.sign(e.deltaY));
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", "End"].includes(e.key) || (e.key === " " && !e.shiftKey)) head(1);
      else if (["ArrowUp", "PageUp", "Home"].includes(e.key) || e.key === " ") head(-1);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      if (Math.abs(y - touchY) > 4) head(Math.sign(touchY - y));
      touchY = y;
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (lastY.current ?? y);
    lastY.current = y;
    if (reduce || delta === 0) return;
    distance.set(distance.get() + Math.abs(delta));
    if (performance.now() - intent.current.at < INPUT_MEMORY) {
      travel.current = 0;
      facing.set(intent.current.direction);
      return;
    }
    // No recent input (dragging the rail, a jump link): turn only after a sustained change of direction.
    travel.current = Math.sign(delta) === Math.sign(travel.current) ? travel.current + delta : delta;
    if (Math.abs(travel.current) > TURN) facing.set(Math.sign(travel.current));
  });

  const velocity = useVelocity(scrollY);
  const target = useTransform(velocity, (v) => (reduce || Math.abs(v) < 5 ? 0 : Math.min(1, 0.55 + Math.abs(v) / 3600)));
  const effort = useSpring(target, { stiffness: 80, damping: 20 });
  const frame = useTransform([distance, effort], ([d, e]: number[]) => pose((d / STRIDE) * Math.PI * 2, e));
  return { distance, effort, facing, frame };
}

interface PartProps {
  frame: MotionValue<Frame>;
  id: string;
}

function Leg({ frame, side, id }: PartProps & { side: "leftLeg" | "rightLeg" }) {
  const thigh = useTransform(frame, (p) => p[side].thigh);
  const calf = useTransform(frame, (p) => p[side].calf);
  const shoeX = useTransform(frame, (p) => p[side].shoe.x);
  const shoeY = useTransform(frame, (p) => p[side].shoe.y);
  const shoeSize = useTransform(frame, (p) => p[side].shoe.size);
  const toeOut = side === "leftLeg" ? 4 : -4;
  return (
    <g>
      <motion.path d={calf} stroke="#a96b49" strokeWidth="4" />
      <motion.path d={calf} stroke="#d99a73" strokeWidth="2.4" />
      <motion.path d={thigh} stroke="#0b0f1c" strokeWidth="5.8" />
      <motion.path d={thigh} stroke="#2b344f" strokeWidth="3" />
      <motion.g data-shoe style={{ x: shoeX, y: shoeY, scale: shoeSize, rotate: toeOut }}>
        <ellipse cy="0.6" rx="3.1" ry="5.2" fill="#0c1020" />
        <ellipse rx="2.65" ry="4.7" fill={`url(#${id}-shoe)`} />
        <path d="M-1.3-.8 1.3.4M-1.3.8 1.3 2" stroke="#2048f5" strokeWidth="0.6" />
        <path d="M-1.9 2.9Q0 4.9 1.9 2.9" stroke="#2048f5" strokeWidth="0.9" />
      </motion.g>
    </g>
  );
}

function Arm({ frame, side, id }: PartProps & { side: "leftArm" | "rightArm" }) {
  const upper = useTransform(frame, (p) => p[side].upper);
  const lower = useTransform(frame, (p) => p[side].lower);
  const x = useTransform(frame, (p) => p[side].hand[0]);
  const y = useTransform(frame, (p) => p[side].hand[1]);
  return (
    <g>
      <motion.path d={upper} stroke="#8f5638" strokeWidth="4.8" />
      <motion.path d={upper} stroke="#e0a47c" strokeWidth="3.1" />
      <motion.path d={lower} stroke="#8f5638" strokeWidth="3.5" />
      <motion.path d={lower} stroke="#dc9f76" strokeWidth="2.1" />
      <motion.circle cx={x} cy={y} r="2" fill={`url(#${id}-skin)`} />
    </g>
  );
}

/**
 * An athlete on a treadmill, viewed from above and driven by page scrolling: strides and belt follow the distance
 * scrolled, effort follows scroll speed, and the whole machine turns around when scrolling back up.
 */
export function Runner({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { distance, effort, facing, frame } = useRunnerMotion();

  const torso = useTransform(frame, (p) => p.torso);
  const spine = useTransform(frame, (p) => p.spine);
  const leftX = useTransform(frame, (p) => p.left[0] + 0.4);
  const leftY = useTransform(frame, (p) => p.left[1]);
  const rightX = useTransform(frame, (p) => p.right[0] - 0.4);
  const rightY = useTransform(frame, (p) => p.right[1]);
  const neckY = useTransform(frame, (p) => p.chest + 0.5);
  const headY = useTransform(frame, (p) => p.head);
  const shadowY = useTransform(frame, (p) => p.chest);
  // The belt runs against the direction of travel.
  const belt = useTransform(distance, (d) => d / 4);
  const streaks = useTransform(effort, [0.5, 1], [0, 0.75]);

  return (
    <motion.svg data-runner viewBox="0 0 48 68" className={className} style={{ scaleY: facing }} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" x2="1">
          <stop offset="0" stopColor="#4a536b" />
          <stop offset="0.22" stopColor="#eef1f9" />
          <stop offset="0.5" stopColor="#8d96ae" />
          <stop offset="0.8" stopColor="#dfe4f0" />
          <stop offset="1" stopColor="#3c445a" />
        </linearGradient>
        <linearGradient id={`${id}-deck`} x1="0" x2="1">
          <stop offset="0" stopColor="#070a13" />
          <stop offset="0.5" stopColor="#222b44" />
          <stop offset="1" stopColor="#070a13" />
        </linearGradient>
        <linearGradient id={`${id}-vest`} x1="0" x2="1">
          <stop offset="0" stopColor="#0f2380" />
          <stop offset="0.35" stopColor="#3d63ff" />
          <stop offset="0.5" stopColor="#6f8cff" />
          <stop offset="0.68" stopColor="#2048f5" />
          <stop offset="1" stopColor="#0c1b66" />
        </linearGradient>
        <radialGradient id={`${id}-skin`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f7d0ab" />
          <stop offset="0.6" stopColor="#d8976d" />
          <stop offset="1" stopColor="#935a3b" />
        </radialGradient>
        <radialGradient id={`${id}-hair`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#6a4a3a" />
          <stop offset="0.55" stopColor="#2b1c17" />
          <stop offset="1" stopColor="#0f0908" />
        </radialGradient>
        <radialGradient id={`${id}-shoe`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.65" stopColor="#dfe3ee" />
          <stop offset="1" stopColor="#8b93a8" />
        </radialGradient>
        <radialGradient id={`${id}-shade`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* treadmill: frame, deck, moving belt */}
      <rect x="4" y="1" width="40" height="66" rx="7" fill={`url(#${id}-metal)`} />
      <rect x="5.4" y="2.4" width="37.2" height="63.2" rx="6" fill="#0a0e1b" />
      <rect x="10.5" y="4" width="27" height="51" rx="2" fill={`url(#${id}-deck)`} />
      <motion.path d="M24 5V54" stroke="#aab8ee" strokeOpacity="0.16" strokeWidth="26" strokeLinecap="butt" strokeDasharray="0.8 4.2" style={{ strokeDashoffset: belt }} />
      <path d="M11.5 4.5V54.5M36.5 4.5V54.5" stroke="#8fa6ff" strokeOpacity="0.5" strokeWidth="0.5" />
      <rect x="10.5" y="2.8" width="27" height="2.6" rx="1.3" fill={`url(#${id}-metal)`} />

      {/* speed streaks trailing behind */}
      <motion.path d="M15 7v7M24 5v5M33 7v7" stroke="#c3d0ff" strokeWidth="0.9" style={{ opacity: streaks }} />

      <motion.ellipse cx="25.5" cy={shadowY} rx="14" ry="17" fill={`url(#${id}-shade)`} />

      <Leg frame={frame} side="leftLeg" id={id} />
      <Leg frame={frame} side="rightLeg" id={id} />

      {/* shorts */}
      <ellipse cx="24" cy="27.5" rx="6.4" ry="4.4" fill="#161d31" />

      <Arm frame={frame} side="leftArm" id={id} />
      <Arm frame={frame} side="rightArm" id={id} />

      {/* shoulders and vest */}
      <motion.circle cx={leftX} cy={leftY} r="3.7" fill={`url(#${id}-skin)`} />
      <motion.circle cx={rightX} cy={rightY} r="3.7" fill={`url(#${id}-skin)`} />
      <motion.path d={torso} fill={`url(#${id}-vest)`} stroke="#0a1552" strokeWidth="0.6" />
      <motion.path d={spine} stroke="#0e2178" strokeOpacity="0.7" strokeWidth="0.8" />
      <motion.circle cx="24" cy={neckY} r="3" fill={`url(#${id}-skin)`} />

      {/* head with headphones */}
      <motion.g data-head style={{ x: 24, y: headY }}>
        <ellipse cy="2.6" rx="1.1" ry="1.6" fill={`url(#${id}-skin)`} />
        <ellipse rx="4.5" ry="5" fill={`url(#${id}-hair)`} />
        <path d="M-2.4-2.6Q0-4.2 2.4-2.6M-3-.6Q-1.5-2 0-1.2" stroke="#8a6450" strokeOpacity="0.8" strokeWidth="0.5" />
        <path d="M-5 .4Q0-2.6 5 .4" stroke="#e9edf7" strokeWidth="1.2" />
        <rect x="-6.2" y="-1.4" width="2.4" height="4.4" rx="1.2" fill={`url(#${id}-metal)`} />
        <rect x="3.8" y="-1.4" width="2.4" height="4.4" rx="1.2" fill={`url(#${id}-metal)`} />
      </motion.g>

      {/* hand rails and console sit above the runner */}
      <path d="M7.8 36V57M40.2 36V57" stroke="#2b3248" strokeWidth="3.6" />
      <path d="M7.8 36V57M40.2 36V57" stroke="#aab4cf" strokeWidth="2.2" />
      <path d="M7.4 36V57M39.8 36V57" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.6" />
      <path d="M7.8 36.5v7M40.2 36.5v7" stroke="#10162a" strokeWidth="3.2" />
      <rect x="6.5" y="55.5" width="35" height="10" rx="3.4" fill={`url(#${id}-metal)`} />
      <rect x="14" y="57.4" width="20" height="6.2" rx="1.4" fill="#060a14" stroke="#10162a" strokeWidth="0.5" />
      <path d="M16.5 60.6h4l1.6-2 2 3.8 1.7-1.8h5.7" stroke="#6ee7b7" strokeWidth="0.8" />
      <circle cx="10" cy="60.5" r="1.4" fill="#ef4444" />
      <circle cx="38" cy="60.5" r="1.4" fill="#22c55e" />
    </motion.svg>
  );
}
