import type { Metadata } from "next";
import { MessageSquareQuote } from "lucide-react";
import { getTestimonials } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { Reveal } from "@/components/common/Reveal";
import { ButtonLink } from "@/components/common/Button";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { StarRating } from "@/components/common/StarRating";
import { TrialCta } from "@/components/sections/HomeSections";
import { defaultHome } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Testimonials",
  description: "Read genuine reviews and stories from SKY Gym & Fitness Center members.",
  path: "/testimonials",
  image: images.testimonialsHeader,
});

export default async function TestimonialsPage() {
  const testimonials = await getTestimonials();
  const avg = testimonials.length ? testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length : 0;
  return (
    <>
      <PageHeader
        eyebrow="Testimonials"
        title="Real members. Real progress."
        intro="Stories shared by the people who train with us every week."
        image={images.testimonialsHeader}
        imageAlt="Group of people running together outdoors"
        crumb="Testimonials"
      />
      <section className="section">
        <div className="container-x">
          {testimonials.length === 0 ? (
            <EmptyState
              icon={MessageSquareQuote}
              title="Member stories coming soon"
              body="We only publish genuine reviews shared by our members. Train with us and be one of the first to share your experience."
              action={
                <ButtonLink href="/book-trial" arrow>
                  Book a free trial
                </ButtonLink>
              }
            />
          ) : (
            <>
              <div className="mb-12 flex flex-col items-center gap-2 text-center">
                <p className="font-display text-5xl font-extrabold text-navy">{avg.toFixed(1)}</p>
                <StarRating rating={Math.round(avg)} />
                <p className="text-sm text-muted">
                  Average rating from {testimonials.length} member review{testimonials.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="columns-1 gap-6 md:columns-2 lg:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
                {testimonials.map((t, i) => (
                  <Reveal key={t.id} delay={(i % 3) * 0.06}>
                    <TestimonialCard t={t} />
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
