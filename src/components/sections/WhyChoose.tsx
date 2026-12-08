import { RotateCw } from "lucide-react";
import { whyChoose } from "@/config/site";
import { Icon } from "@/components/common/Icon";
import { SectionHeading } from "@/components/common/SectionHeading";
import { FlipCard, FlipIn } from "@/components/common/Motion";
import { Carousel } from "@/components/common/Carousel";

export function WhyChoose() {
  return (
    <section className="section bg-mist">
      <div className="container-x">
        <SectionHeading
          eyebrow="Why choose SKY Gym"
          title={
            <>
              Everything you need to train <span className="text-royal">better</span>, under one roof.
            </>
          }
          intro="From your first session to your next personal best, we combine expert guidance, quality equipment and a motivating environment."
        />
        {/* Phones: swipeable carousel */}
        <div className="sm:hidden">
          <Carousel label="Why choose SKY Gym" itemClassName="w-[85%]">
            {whyChoose.map((f, i) => (
              <WhyCard key={f.title} item={f} index={i} />
            ))}
          </Carousel>
        </div>
        {/* Tablets and up: grid with flip-in entrance */}
        <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {whyChoose.map((f, i) => (
            <FlipIn key={f.title} delay={(i % 3) * 0.12} axis="x" className="h-full">
              <WhyCard item={f} index={i} />
            </FlipIn>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyCard({ item: f, index: i }: { item: (typeof whyChoose)[number]; index: number }) {
  const num = String(i + 1).padStart(2, "0");
  return (
    <FlipCard
      label={f.title}
      className="h-full"
      front={
        <div className="flex h-full min-h-64 flex-col rounded-2xl border border-line bg-white p-8 lg:p-10">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-14 items-center justify-center rounded-xl bg-ice text-royal">
              <Icon name={f.icon} className="size-7" />
            </span>
            <span className="font-display text-sm font-bold text-muted/60">{num}</span>
          </div>
          <h3 className="mt-auto pt-10 text-xl font-bold">{f.title}</h3>
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-royal">
            <RotateCw className="size-4" aria-hidden />
            <span className="hidden lg:inline">Hover to discover</span>
            <span className="lg:hidden">Tap to discover</span>
          </p>
        </div>
      }
      back={
        <div className="relative flex h-full min-h-64 flex-col overflow-hidden rounded-2xl bg-navy p-8 lg:p-10">
          <span className="absolute -top-6 -right-2 font-display text-[7rem] leading-none font-extrabold text-white/[0.05]" aria-hidden>
            {num}
          </span>
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-royal text-white">
            <Icon name={f.icon} className="size-6" />
          </span>
          <h3 className="mt-6 text-xl font-bold text-white">{f.title}</h3>
          <p className="mt-3 leading-relaxed text-white/75">{f.body}</p>
        </div>
      }
    />
  );
}
