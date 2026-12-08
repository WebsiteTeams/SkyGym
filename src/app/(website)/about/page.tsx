import type { Metadata } from "next";
import { Compass, Eye, ShieldCheck } from "lucide-react";
import { getAboutContent, getTrainers } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { SmartImage } from "@/components/common/SmartImage";
import { Reveal } from "@/components/common/Reveal";
import { Fade, FlipIn, ScrollUnveil } from "@/components/common/Motion";
import { SectionHeading } from "@/components/common/SectionHeading";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { TrainersSection, TrialCta } from "@/components/sections/HomeSections";
import { defaultHome } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description: "Learn about SKY Gym & Fitness Center — our mission, values and the coaching approach behind every member's progress.",
  path: "/about",
  image: images.aboutHero,
});

export default async function AboutPage() {
  const [about, trainers] = await Promise.all([getAboutContent(), getTrainers()]);
  return (
    <>
      <PageHeader eyebrow="About us" title={about.title} intro={about.intro} image={images.aboutHero} imageAlt="SKY Gym training floor" crumb="About" />

      <section className="section">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <ScrollUnveil className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
            <SmartImage src={about.storyImage} alt="Inside the SKY Gym training space" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </ScrollUnveil>
          <div>
            <Fade from="left">
              <p className="eyebrow mb-5">Our story</p>
              <h2 className="heading-lg">Built around coaching, consistency and community.</h2>
              <p className="lead mt-6 whitespace-pre-line">{about.story}</p>
            </Fade>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              <Reveal className="rounded-2xl bg-mist p-6">
                <Compass className="size-7 text-royal" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-4 text-lg font-bold">Our mission</h3>
                <p className="mt-2 leading-relaxed">{about.mission}</p>
              </Reveal>
              <Reveal delay={0.08} className="rounded-2xl bg-navy p-6 text-white/75">
                <Eye className="size-7 text-royal" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-4 text-lg font-bold text-white">Our vision</h3>
                <p className="mt-2 leading-relaxed">{about.vision}</p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {about.values.length > 0 && (
        <section className="section bg-mist">
          <div className="container-x">
            <SectionHeading align="center" eyebrow="Our values" title="What we stand for." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {about.values.map((v, i) => (
                <FlipIn key={v.title} delay={i * 0.12} className="rounded-2xl border border-line bg-white p-8">
                  <ShieldCheck className="size-8 text-royal" strokeWidth={1.75} aria-hidden />
                  <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                  <p className="mt-2 leading-relaxed">{v.body}</p>
                </FlipIn>
              ))}
            </div>
          </div>
        </section>
      )}

      <WhyChoose />
      <TrainersSection trainers={trainers} />
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
