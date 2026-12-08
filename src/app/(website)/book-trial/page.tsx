import type { Metadata } from "next";
import { CalendarCheck, ClipboardList, Dumbbell, PhoneCall } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { TrialForm } from "@/components/forms/TrialForm";

export const metadata: Metadata = pageMetadata({
  title: "Book a Free Trial",
  description: "Book your free trial session at SKY Gym & Fitness Center. Choose a date and time and our team will confirm your visit.",
  path: "/book-trial",
  image: images.trialCta,
});

const steps = [
  { Icon: ClipboardList, title: "Send your request", body: "Pick a preferred date, time and your main fitness goal." },
  { Icon: PhoneCall, title: "We confirm", body: "Our team calls you to confirm your session time." },
  { Icon: Dumbbell, title: "Train with us", body: "Tour the facilities and complete a guided session." },
  { Icon: CalendarCheck, title: "Decide with confidence", body: "Get advice on the right membership — no pressure." },
];

export default function BookTrialPage() {
  return (
    <>
      <PageHeader
        eyebrow="Free trial"
        title="YOUR FITNESS JOURNEY STARTS TODAY."
        intro="Experience SKY Gym before you commit. Book a free trial session and meet our team."
        image={images.trialCta}
        imageAlt="Athlete stretching before a workout"
        crumb="Book a Free Trial"
      />
      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-5 lg:gap-20">
          <div className="lg:col-span-2">
            <Reveal>
              <p className="eyebrow mb-5">How it works</p>
              <h2 className="heading-lg">Four simple steps to your first session.</h2>
            </Reveal>
            <ol className="mt-10 space-y-8">
              {steps.map(({ Icon, title, body }, i) => (
                <Reveal key={title} delay={i * 0.06}>
                  <li className="flex gap-5">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-ice text-royal">
                      <Icon className="size-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold">
                        <span className="mr-2 text-royal">{i + 1}.</span>
                        {title}
                      </h3>
                      <p className="mt-1 leading-relaxed">{body}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal delay={0.1} className="rounded-2xl border border-line bg-white p-6 shadow-[0_30px_60px_-30px_rgba(23,28,43,0.25)] sm:p-10 lg:col-span-3">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">BOOK YOUR FREE TRIAL</h2>
            <p className="mt-2 mb-8">Fields marked * are required. We will only use your details to arrange your visit.</p>
            <TrialForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
