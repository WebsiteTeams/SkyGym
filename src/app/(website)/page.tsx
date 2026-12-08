import { getFacilities, getGallery, getHomeContent, getPlans, getTestimonials, getTrainers } from "@/services/content";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { Statement } from "@/components/sections/Statement";
import { KineticType } from "@/components/common/ScrollFx";
import { ProgramsCarousel } from "@/components/sections/ProgramsCarousel";
import {
  FacilitiesSection,
  GallerySection,
  MembershipSection,
  TestimonialsSection,
  TrainersSection,
  TrialCta,
} from "@/components/sections/HomeSections";

export default async function HomePage() {
  const [content, facilities, plans, trainers, gallery, testimonials] = await Promise.all([
    getHomeContent(),
    getFacilities(),
    getPlans(),
    getTrainers(),
    getGallery(),
    getTestimonials(),
  ]);

  return (
    <>
      <Hero content={content} />
      <Intro content={content} />
      <WhyChoose />
      <Statement />
      <FacilitiesSection facilities={facilities} />
      <ProgramsCarousel />
      <KineticType top="Strength · Endurance" bottom="Show up · Lift · Repeat" />
      <MembershipSection plans={plans} />
      <TrainersSection trainers={trainers} />
      <GallerySection items={gallery} />
      <TestimonialsSection testimonials={testimonials} />
      <TrialCta title={content.ctaTitle} subtitle={content.ctaSubtitle} />
    </>
  );
}
