import { Fragment } from "react";
import { VelocityMarquee } from "@/components/common/ScrollFx";

const items = ["Strength Training", "Conditioning", "Personal Coaching", "Functional Fitness", "Muscle Building", "Mobility", "Cardio Endurance"];

/** Brand strip of training disciplines that reacts to scrolling. Pauses on hover; static for reduced motion. */
export function DisciplineBand() {
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {items.map((item) => (
        <Fragment key={item}>
          <span className="px-6 font-display text-2xl font-extrabold tracking-tight whitespace-nowrap text-white sm:px-10 sm:text-3xl">{item}</span>
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-white/40" aria-hidden>
            <path d="M12 2l2.4 7.6H22l-6.2 4.5 2.4 7.6L12 17.2l-6.2 4.5 2.4-7.6L2 9.6h7.6z" fill="currentColor" />
          </svg>
        </Fragment>
      ))}
    </div>
  );
  return (
    <section aria-label="Training disciplines" className="group relative overflow-hidden bg-royal py-6 sm:py-7">
      <p className="sr-only">{items.join(", ")}</p>
      <VelocityMarquee>{row}</VelocityMarquee>
    </section>
  );
}
