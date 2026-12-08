import type { Metadata } from "next";
import { UserRound } from "lucide-react";
import { getTrainers } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { EmptyState } from "@/components/common/EmptyState";
import { ButtonLink } from "@/components/common/Button";
import { TrainerCard } from "@/components/cards/TrainerCard";
import { TrialCta } from "@/components/sections/HomeSections";
import { defaultHome } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Our Trainers",
  description: "Meet the qualified personal trainers and coaches at SKY Gym & Fitness Center.",
  path: "/trainers",
  image: images.trainersHeader,
});

export default async function TrainersPage() {
  const trainers = await getTrainers();
  return (
    <>
      <PageHeader
        eyebrow="Our trainers"
        title="Expert coaching for every goal."
        intro="Our coaches help you train with correct technique, follow a structured plan and stay motivated week after week."
        image={images.trainersHeader}
        imageAlt="Athlete performing a heavy barbell squat"
        crumb="Trainers"
      />
      <section className="section">
        <div className="container-x">
          {trainers.length === 0 ? (
            <EmptyState
              icon={UserRound}
              title="Trainer profiles coming soon"
              body="Our coaching team profiles are being prepared. Book a free trial to meet our trainers in person."
              action={
                <ButtonLink href="/book-trial" arrow>
                  Book a free trial
                </ButtonLink>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {trainers.map((t, i) => (
                <Reveal key={t.id} delay={(i % 4) * 0.06} className="h-full">
                  <TrainerCard trainer={t} detailed />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
