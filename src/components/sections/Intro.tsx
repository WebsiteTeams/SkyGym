import { Target } from "lucide-react";
import { ButtonLink } from "@/components/common/Button";
import { SmartImage } from "@/components/common/SmartImage";
import { Fade, Parallax, Tilt } from "@/components/common/Motion";
import { images } from "@/config/images";
import type { HomeContent } from "@/types";

export function Intro({ content }: { content: HomeContent }) {
  return (
    <section id="welcome" className="section scroll-mt-16 overflow-hidden">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Fade from="right" className="relative">
          <Tilt max={4} className="[transform-style:preserve-3d]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl shadow-royal/20 sm:aspect-[5/4] lg:aspect-[4/5]">
            <Parallax className="absolute -inset-y-[8%] inset-x-0" offset={40}>
              <SmartImage
                src={content.introImage}
                alt="Spacious SKY Gym training floor with racks, benches and free weights"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </Parallax>
          </div>
          </Tilt>
          <div className="absolute -right-4 -bottom-8 hidden w-56 overflow-hidden rounded-xl border-8 border-white shadow-xl sm:block lg:-right-10">
            <div className="relative aspect-square">
              <SmartImage src={images.introDetail} alt="Member training on a strength machine" fill sizes="224px" className="object-cover" />
            </div>
          </div>
          <div className="absolute top-8 -left-3 -z-10 h-2/3 w-1/2 rounded-2xl bg-ice" aria-hidden />
        </Fade>

        <div>
          <Fade from="left">
            <p className="eyebrow mb-5">{content.introEyebrow}</p>
            <h2 className="heading-lg">{content.introTitle}</h2>
            <p className="lead mt-6">{content.introBody}</p>
          </Fade>
          <Fade from="left" delay={0.12}>
            <div className="mt-8 flex gap-5 rounded-2xl border-l-4 border-royal bg-mist p-6">
              <Target className="mt-1 size-7 shrink-0 text-royal" strokeWidth={1.75} aria-hidden />
              <div>
                <h3 className="text-lg font-bold">{content.missionTitle}</h3>
                <p className="mt-2 leading-relaxed">{content.missionBody}</p>
              </div>
            </div>
            <ButtonLink href="/about" variant="dark" size="lg" arrow className="mt-10">
              Learn More
            </ButtonLink>
          </Fade>
        </div>
      </div>
    </section>
  );
}
