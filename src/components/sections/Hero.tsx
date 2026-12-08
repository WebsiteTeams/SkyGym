import { CalendarDays, Dumbbell, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/common/Button";
import { Reveal } from "@/components/common/Reveal";
import { TextReveal } from "@/components/common/Motion";
import { HeroMedia } from "./HeroMedia";
import { DisciplineBand } from "./DisciplineBand";
import { DepthExit } from "@/components/common/ScrollFx";
import { Hero3D } from "@/components/three/Hero3D";
import { Magnetic } from "@/components/common/Motion";
import { images } from "@/config/images";
import type { HomeContent } from "@/types";

export function Hero({ content }: { content: HomeContent }) {
  // "BUILD YOUR STRENGTH. DEFINE YOUR FUTURE." → the final sentence gets the accent colour.
  const parts = content.heroTitle.split(/(?<=\.)\s+/);
  const lines = parts.map((text, i) => ({ text, className: i === parts.length - 1 && parts.length > 1 ? "text-royal" : undefined }));

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#07090f] max-sm:justify-end!">
      <HeroMedia
        slides={[
          { src: content.heroImage, alt: "Athlete preparing to deadlift a loaded barbell in a dark, dramatic gym setting", focus: "52%" },
          ...images.heroSlides,
        ]}
      />
      {/* Phones: darken the top for the navbar and fade the photo into the text area below */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[52%] bg-gradient-to-b from-[#07090f]/55 via-[#07090f]/0 via-30% to-[#07090f] sm:hidden" aria-hidden />
      {/* Tablet & desktop: text sits on the left, so darken left-to-right */}
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-[#07090f] via-[#07090f]/75 to-transparent sm:block" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-[#07090f] to-transparent" aria-hidden />
      {/* fine vertical rules for an architectural, editorial feel */}
      <div className="pointer-events-none absolute inset-0 -z-10 hidden lg:block" aria-hidden>
        <div className="container-x relative h-full">
          {[25, 50, 75].map((p) => (
            <span key={p} className="absolute inset-y-0 w-px bg-white/[0.04]" style={{ left: `${p}%` }} />
          ))}
        </div>
      </div>

      <Hero3D />

      <DepthExit className="relative z-10 w-full">
        <div className="container-x relative z-10 pt-28 pb-28 sm:pb-32 lg:pt-24 lg:pb-28 short:pt-24 short:pb-24">
          <div className="max-w-3xl">
            <Reveal afterIntro y={12}>
              <p className="eyebrow mb-4 text-white/80 sm:mb-6 before:bg-royal lg:mb-[3vh] short:mb-3">{content.heroEyebrow}</p>
            </Reveal>
            <TextReveal
              afterIntro
              lines={lines}
              delay={0.15}
              className="font-display text-[2.3rem] leading-[1.02] min-[400px]:text-[2.6rem] font-extrabold tracking-tight text-white sm:text-6xl lg:text-[clamp(3rem,8.2vh,5.25rem)] short:text-[2.6rem]"
            />
            <Reveal afterIntro delay={0.7} y={16}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:mt-8 sm:text-xl lg:mt-[3.5vh] short:mt-4 short:text-base">{content.heroSubtitle}</p>
            </Reveal>
            <Reveal afterIntro delay={0.85} y={16}>
              <div className="mt-7 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:gap-4 lg:mt-[4.5vh] short:mt-6">
                <Magnetic>
                  <ButtonLink href="/contact#enquire" size="lg" arrow className="w-full sm:w-auto">
                    Join Now
                  </ButtonLink>
                </Magnetic>
                <Magnetic>
                  <ButtonLink href="/memberships" size="lg" variant="outline-light" className="w-full sm:w-auto">
                    Explore Membership
                  </ButtonLink>
                </Magnetic>
              </div>
            </Reveal>
          </div>

          <Reveal afterIntro delay={1.05} y={16} className="mt-[5vh] hidden max-w-3xl grid-cols-3 border-t border-white/15 pt-[3vh] md:[@media(min-height:800px)]:grid">
            {[
              { Icon: Dumbbell, title: "Strength & cardio", body: "Fully equipped training zones" },
              { Icon: UserRound, title: "Expert coaching", body: "Guidance at every level" },
              { Icon: CalendarDays, title: "Free trial", body: "Try a session before you join" },
            ].map(({ Icon, title, body }) => (
              <div key={title} className="flex items-start gap-3 pr-6">
                <Icon className="mt-0.5 size-6 shrink-0 text-royal" strokeWidth={1.75} aria-hidden />
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm text-white/60">{body}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </DepthExit>

      {/* discipline band anchored to the bottom edge of the hero screen */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <DisciplineBand />
      </div>
    </section>
  );
}
