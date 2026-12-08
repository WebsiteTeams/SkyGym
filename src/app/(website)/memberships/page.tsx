import type { Metadata } from "next";
import { getPlans } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { MembershipSection, TrialCta } from "@/components/sections/HomeSections";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { defaultHome } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Membership Plans",
  description: "Compare monthly, quarterly, half-yearly and annual memberships at SKY Gym & Fitness Center and enquire for current rates.",
  path: "/memberships",
  image: images.membershipHeader,
});

const faqs = [
  { q: "Can I try the gym before buying a membership?", a: "Yes. Book a free trial session and we will show you around, help you with a workout and answer any questions before you decide." },
  { q: "How do I find out the current price?", a: "Click “Enquire Now” on any plan or contact us directly. Our team will share current rates and any ongoing offers." },
  { q: "Do I need experience to join?", a: "Not at all. Our trainers work with complete beginners as well as experienced lifters, and will help you start safely." },
  { q: "What about personal training?", a: "Ask our team about personal training options and how they can complement your membership, goals and schedule." },
];

export default async function MembershipsPage() {
  const plans = await getPlans();
  return (
    <>
      <PageHeader
        eyebrow="Membership"
        title="Invest in a stronger, healthier you."
        intro="Choose the plan that matches your commitment. Every membership includes access to our training floor and a supportive team to guide you."
        image={images.membershipHeader}
        imageAlt="Barbell rack overlooking the city at sunrise"
        crumb="Membership"
      />
      <MembershipSection plans={plans} />
      <section className="section">
        <div className="container-x max-w-4xl">
          <SectionHeading align="center" eyebrow="FAQ" title="Membership questions, answered." />
          <div className="divide-y divide-line rounded-2xl border border-line">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.04}>
                <details className="group p-6 sm:p-8" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-bold text-navy">
                    {f.q}
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ice text-royal transition-transform group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="mt-4 leading-relaxed">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <TrialCta title={defaultHome.ctaTitle} subtitle={defaultHome.ctaSubtitle} />
    </>
  );
}
