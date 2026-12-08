import Link from "next/link";
import { ArrowUpRight, Gauge, Timer } from "lucide-react";
import { programs } from "@/config/site";
import { Carousel } from "@/components/common/Carousel";
import { ButtonLink } from "@/components/common/Button";
import { SectionHeading } from "@/components/common/SectionHeading";
import { SmartImage } from "@/components/common/SmartImage";
import { Icon } from "@/components/common/Icon";

/** Homepage showcase of the workout programmes as a draggable carousel. */
export function ProgramsCarousel() {
  return (
    <section className="section overflow-hidden bg-navy">
      <div className="container-x">
        <SectionHeading
          dark
          eyebrow="Workout programs"
          title="Find the training focus that moves you forward."
          intro="Structured programmes for every goal — each one personalised by our coaches to your level and schedule."
          action={
            <ButtonLink href="/programs" variant="outline-light" arrow>
              All programs
            </ButtonLink>
          }
        />
        <Carousel label="Workout programs" dark itemClassName="w-[82%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]">
          {programs.map((p, i) => (
            <Link
              key={p.slug}
              href={`/programs#${p.slug}`}
              draggable={false}
              className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-black/30"
            >
              <SmartImage
                src={p.image}
                alt={`${p.title} training`}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
                className="-z-10 object-cover transition-transform duration-[1400ms] ease-premium group-hover:scale-110"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/50 to-navy/5 transition-opacity duration-500 group-hover:opacity-90" aria-hidden />
              <span className="absolute top-6 left-6 font-display text-6xl font-extrabold text-white/15" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="absolute top-6 right-6 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-royal">
                <ArrowUpRight className="size-5" aria-hidden />
              </span>
              <div className="p-7">
                <span className="mb-4 inline-flex size-11 items-center justify-center rounded-lg bg-royal text-white">
                  <Icon name={p.icon} className="size-5" />
                </span>
                <h3 className="text-2xl font-bold text-white">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-white/70">{p.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-white/85">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5">
                    <Gauge className="size-3.5" aria-hidden /> {p.level}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5">
                    <Timer className="size-3.5" aria-hidden /> {p.frequency}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
