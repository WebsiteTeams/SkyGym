import type { Metadata } from "next";
import { CalendarDays, Check, Gauge, Timer } from "lucide-react";
import { programs, defaultHome } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { SmartImage } from "@/components/common/SmartImage";
import { FlipIn } from "@/components/common/Motion";
import { Icon } from "@/components/common/Icon";
import { SectionHeading } from "@/components/common/SectionHeading";
import { TrialCta } from "@/components/sections/HomeSections";

export const metadata: Metadata = pageMetadata({
  title: "Workout Programs",
  description: "Structured workout programmes at SKY Gym: strength, fat loss, muscle building, HIIT, functional fitness and mobility.",
  path: "/programs",
  image: images.programsHeader,
});

export default function ProgramsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Workout programs"
        title="Structured programmes. Measurable progress."
        intro="Choose a training focus and our coaches will tailor it to your level, schedule and goals."
        image={images.programsHeader}
        imageAlt="Athlete performing barbell curls in a gym"
        crumb="Programs"
      />
      <section className="section">
        <div className="container-x">
          <SectionHeading
            eyebrow="Find your focus"
            title="Programmes for every goal and every level."
            intro="Every programme starts with an assessment and is adjusted as you progress. Durations and frequencies are typical guides — your coach will personalise them."
          />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {programs.map((p, i) => (
              <FlipIn key={p.slug} delay={(i % 3) * 0.12} className="h-full">
                <article id={p.slug} className="flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="relative aspect-[16/10]">
                    <SmartImage src={p.image} alt={`${p.title} training session`} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                    <span className="absolute top-4 left-4 inline-flex size-11 items-center justify-center rounded-lg bg-royal text-white">
                      <Icon name={p.icon} className="size-5" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <h2 className="text-2xl font-bold">{p.title}</h2>
                    <p className="mt-3 leading-relaxed">{p.summary}</p>
                    <dl className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-3 rounded-xl bg-mist p-4 text-sm">
                      {[
                        { Icon: Gauge, label: "Level", value: p.level },
                        { Icon: CalendarDays, label: "Duration", value: p.duration },
                        { Icon: Timer, label: "Frequency", value: p.frequency },
                      ].map(({ Icon: I, label, value }) => (
                        <div key={label} className="min-w-0">
                          <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <I className="size-3.5" aria-hidden /> {label}
                          </dt>
                          <dd className="mt-1 font-semibold text-navy">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <ul className="mt-6 flex-1 space-y-2.5">
                      {p.focus.map((f) => (
                        <li key={f} className="flex items-center gap-3 text-[15px]">
                          <Check className="size-4 shrink-0 text-royal" strokeWidth={2.5} aria-hidden /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </FlipIn>
            ))}
          </div>
        </div>
      </section>
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
