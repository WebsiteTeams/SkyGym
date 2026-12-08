import type { Metadata } from "next";
import { Check, Info } from "lucide-react";
import { nutritionGoals, nutritionPrinciples } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { SmartImage } from "@/components/common/SmartImage";
import { Reveal } from "@/components/common/Reveal";
import { ScrollUnveil } from "@/components/common/Motion";
import { Icon } from "@/components/common/Icon";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ButtonLink } from "@/components/common/Button";

export const metadata: Metadata = pageMetadata({
  title: "Diet & Nutrition",
  description: "Practical, evidence-based nutrition guidance from SKY Gym to support fat loss, muscle gain and performance.",
  path: "/nutrition",
  image: images.nutritionHeader,
});

export default function NutritionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Diet & nutrition"
        title="Fuel your training. Support your results."
        intro="Training builds the stimulus — nutrition and recovery build the results. Here are the principles our coaches use with members."
        image={images.nutritionHeader}
        imageAlt="Healthy bowl of fresh vegetables, eggs and avocado"
        crumb="Nutrition"
      />

      <section className="section">
        <div className="container-x">
          <SectionHeading eyebrow="Core principles" title="Simple habits that make the biggest difference." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {nutritionPrinciples.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06} className="rounded-2xl border border-line p-7">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-ice text-royal">
                  <Icon name={p.icon} className="size-6" />
                </span>
                <h3 className="mt-6 text-lg font-bold">{p.title}</h3>
                <p className="mt-2 leading-relaxed">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-mist">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <ScrollUnveil className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
            <SmartImage src={images.nutritionMeal} alt="Balanced plate of salad, chickpeas, sweet potato and avocado" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </ScrollUnveil>
          <div>
            <Reveal>
              <p className="eyebrow mb-5">Nutrition by goal</p>
              <h2 className="heading-lg">Match your plate to your goal.</h2>
            </Reveal>
            <div className="mt-10 space-y-5">
              {nutritionGoals.map((g, i) => (
                <Reveal key={g.title} delay={i * 0.06} className="rounded-2xl bg-white p-6">
                  <h3 className="text-lg font-bold">{g.title}</h3>
                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {g.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-[15px]">
                        <Check className="mt-0.5 size-4 shrink-0 text-royal" strokeWidth={2.5} aria-hidden /> {pt}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x max-w-4xl">
          <Reveal className="flex flex-col gap-6 rounded-2xl bg-navy p-8 text-white/75 sm:flex-row sm:items-center sm:p-10">
            <Info className="size-10 shrink-0 text-royal" strokeWidth={1.5} aria-hidden />
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white">Want a plan built around you?</h2>
              <p className="mt-2 leading-relaxed">
                Talk to our team about nutrition guidance alongside your training. This page is general information only — if you have a medical
                condition, please consult a doctor or registered dietitian before changing your diet.
              </p>
            </div>
            <ButtonLink href="/contact#enquire" variant="light" arrow className="shrink-0">
              Ask our team
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
