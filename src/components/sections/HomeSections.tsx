import { CalendarDays, Check, Images, MessageSquareQuote, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/common/Button";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Fade, FlipIn, Tilt } from "@/components/common/Motion";
import { Rise } from "@/components/common/ScrollFx";
import { PortalSection } from "@/components/common/PortalSection";
import { Carousel } from "@/components/common/Carousel";
import { EmptyState } from "@/components/common/EmptyState";
import { SmartImage } from "@/components/common/SmartImage";
import { FacilityCard } from "@/components/cards/FacilityCard";
import { PlanCard } from "@/components/cards/PlanCard";
import { TrainerCard } from "@/components/cards/TrainerCard";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { TrialForm } from "@/components/forms/TrialForm";
import { GalleryGrid } from "./GalleryGrid";
import { PlanCarousel } from "./PlanCarousel";
import { images } from "@/config/images";
import type { FacilityItem, GalleryItem, Plan, TestimonialItem, TrainerItem } from "@/types";

export function FacilitiesSection({ facilities }: { facilities: FacilityItem[] }) {
  if (facilities.length === 0) return null;
  return (
    <section className="section overflow-hidden">
      <div className="container-x">
        <SectionHeading
          eyebrow="Facilities"
          title="Dedicated zones for every kind of training."
          intro="A thoughtfully laid-out training floor so you can move from warm-up to heavy lifts to conditioning without waiting around."
          action={
            <ButtonLink href="/facilities" variant="outline" arrow>
              All facilities
            </ButtonLink>
          }
        />
        <Rise>
        <Carousel label="Facilities">
          {facilities.map((f, i) => (
            <Tilt key={f.id} max={5}>
              <FacilityCard facility={f} index={i} />
            </Tilt>
          ))}
        </Carousel>
        </Rise>
      </div>
    </section>
  );
}

export function MembershipSection({ plans, heading = true }: { plans: Plan[]; heading?: boolean }) {
  const names = plans.map((p) => p.name);
  return (
    <section id="plans" className="section scroll-mt-20 bg-mist">
      <div className="container-x">
        {heading && (
          <SectionHeading
            align="center"
            eyebrow="Membership plans"
            title="Choose the commitment that fits your goals."
            intro="Flexible plans with full access to our training floor. Send an enquiry and our team will share current rates, offers and the best option for you."
          />
        )}
        {plans.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Membership options are being updated"
            body="Get in touch and our team will walk you through the current membership options and rates."
            action={
              <ButtonLink href="/contact#enquire" arrow>
                Enquire now
              </ButtonLink>
            }
          />
        ) : (
          <Rise>
            <PlanCarousel startIndex={Math.max(0, plans.findIndex((p) => p.featured))}>
              {plans.map((p) => (
                <PlanCard key={p.id} plan={p} planNames={names} />
              ))}
            </PlanCarousel>
          </Rise>
        )}
      </div>
    </section>
  );
}

export function TrainersSection({ trainers }: { trainers: TrainerItem[] }) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow="Our trainers"
          title="Coached by people who care about your progress."
          intro="Qualified coaches who teach proper technique, build structured programmes and keep you accountable."
          action={
            trainers.length > 0 && (
              <ButtonLink href="/trainers" variant="outline" arrow>
                Meet the team
              </ButtonLink>
            )
          }
        />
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
          <Rise>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trainers.slice(0, 4).map((t, i) => (
              <FlipIn key={t.id} delay={i * 0.12} className="h-full">
                <TrainerCard trainer={t} />
              </FlipIn>
            ))}
          </div>
          </Rise>
        )}
      </div>
    </section>
  );
}

export function GallerySection({ items }: { items: GalleryItem[] }) {
  return (
    <PortalSection className="section bg-navy">
      <div className="container-x">
        <SectionHeading
          dark
          eyebrow="Gallery"
          title="Step inside SKY Gym."
          intro="A look at the training floor, the equipment and the energy that keeps our members coming back."
          action={
            items.length > 0 && (
              <ButtonLink href="/gallery" variant="outline-light" arrow>
                View full gallery
              </ButtonLink>
            )
          }
        />
        {items.length === 0 ? (
          <EmptyState icon={Images} title="Gallery coming soon" body="New photos of our facilities are on the way." />
        ) : (
          <Rise>
            <GalleryGrid items={items} limit={10} />
          </Rise>
        )}
      </div>
    </PortalSection>
  );
}

export function TestimonialsSection({ testimonials }: { testimonials: TestimonialItem[] }) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow="Member stories"
          title="What our members say."
          action={
            testimonials.length > 3 && (
              <ButtonLink href="/testimonials" variant="outline" arrow>
                Read more stories
              </ButtonLink>
            )
          }
        />
        {testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="Member stories coming soon"
            body="We only publish genuine reviews shared by our members. Train with us and be one of the first to share your experience."
          />
        ) : (
          testimonials.length > 3 ? (
            <Carousel label="Member testimonials">
              {testimonials.map((t) => (
                <TestimonialCard key={t.id} t={t} />
              ))}
            </Carousel>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <FlipIn key={t.id} delay={i * 0.12} className="h-full">
                  <TestimonialCard t={t} />
                </FlipIn>
              ))}
            </div>
          )
        )}
      </div>
    </section>
  );
}

export function TrialCta({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <PortalSection id="free-trial" className="scroll-mt-20 bg-royal">
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 lg:block">
        <SmartImage src={images.trialCta} alt="" fill sizes="50vw" className="object-cover opacity-25 mix-blend-luminosity" />
      </div>
      <div className="container-x grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <Fade from="right">
          <p className="eyebrow mb-5 text-white/80 before:bg-white/60">Free trial</p>
          <h2 className="font-display text-4xl leading-[1.05] font-extrabold text-white sm:text-5xl">{title}</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">{subtitle}</p>
          <ul className="mt-8 space-y-3 text-white">
            {["Guided tour of the facilities", "A session on the training floor", "Advice on the right membership for you"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/15">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Fade>
        <Fade from="left" delay={0.15} className="rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <h3 className="mb-6 font-display text-2xl font-extrabold">BOOK YOUR FREE TRIAL</h3>
          <TrialForm compact dark />
        </Fade>
      </div>
    </PortalSection>
  );
}
