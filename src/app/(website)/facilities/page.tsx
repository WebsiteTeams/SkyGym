import type { Metadata } from "next";
import { Check, Dumbbell } from "lucide-react";
import { getFacilities } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { SmartImage } from "@/components/common/SmartImage";
import { Fade, ScrollUnveil } from "@/components/common/Motion";
import { IconTile } from "@/components/common/Icon";
import { EmptyState } from "@/components/common/EmptyState";
import { ButtonLink } from "@/components/common/Button";
import { TrialCta } from "@/components/sections/HomeSections";
import { defaultHome } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Facilities",
  description: "Explore SKY Gym's strength training, cardio, weight training, functional training, personal training and changing facilities.",
  path: "/facilities",
  image: images.pageHeader,
});

export default async function FacilitiesPage() {
  const facilities = await getFacilities();
  return (
    <>
      <PageHeader
        eyebrow="Facilities"
        title="Premium spaces designed for real training."
        intro="Every zone is planned for flow, safety and focus — so you spend your time training, not waiting."
        image={images.pageHeader}
        imageAlt="Wide view of a modern gym floor"
        crumb="Facilities"
      />
      <section className="section">
        <div className="container-x space-y-20 lg:space-y-28">
          {facilities.length === 0 && (
            <EmptyState
              icon={Dumbbell}
              title="Facility details coming soon"
              body="Visit us for a free trial to see the training floor in person."
              action={<ButtonLink href="/book-trial">Book a free trial</ButtonLink>}
            />
          )}
          {facilities.map((f, i) => (
            <article key={f.id} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <ScrollUnveil className={cn("relative aspect-[4/3] bg-transparent", i % 2 === 1 && "lg:order-2")}>
                {f.image && <SmartImage src={f.image} alt={`${f.title} at SKY Gym`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />}
              </ScrollUnveil>
              <Fade from={i % 2 === 1 ? "right" : "left"} delay={0.08}>
                <div className="flex items-center gap-4">
                  <IconTile name={f.icon} />
                  <span className="font-display text-sm font-bold text-muted">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h2 className="heading-lg mt-6">{f.title}</h2>
                <p className="lead mt-5">{f.description}</p>
                {f.highlights.length > 0 && (
                  <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                    {f.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3">
                        <Check className="mt-0.5 size-5 shrink-0 text-royal" strokeWidth={2.5} aria-hidden />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Fade>
            </article>
          ))}
        </div>
      </section>
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
