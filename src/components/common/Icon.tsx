import {
  Activity,
  Bike,
  Dumbbell,
  Flame,
  HeartPulse,
  ShowerHead,
  Timer,
  Trophy,
  UserRound,
  Users,
  type LucideProps,
} from "lucide-react";

const map = { Activity, Bike, Dumbbell, Flame, HeartPulse, ShowerHead, Timer, Trophy, UserRound, Users };

export function Icon({ name, ...props }: { name?: string } & LucideProps) {
  const Cmp = map[(name as keyof typeof map) ?? "Dumbbell"] ?? Dumbbell;
  return <Cmp strokeWidth={1.75} aria-hidden {...props} />;
}

/** Consistent icon tile: royal-blue glyph on a soft ice-blue square. */
export function IconTile({ name, className = "" }: { name?: string; className?: string }) {
  return (
    <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-ice text-royal ${className}`}>
      <Icon name={name} className="size-6" />
    </span>
  );
}
