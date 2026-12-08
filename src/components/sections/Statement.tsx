import { ScrollHighlight } from "@/components/common/Motion";
import { Fade } from "@/components/common/Motion";
import { PortalSection } from "@/components/common/PortalSection";

/** Brand statement whose words light up as the visitor scrolls through it. */
export function Statement() {
  return (
    <PortalSection className="bg-navy py-28 sm:py-36" label="Our approach">
      <div className="pointer-events-none absolute -top-40 -left-40 size-[32rem] rounded-full bg-royal/20 blur-[120px]" aria-hidden />
      <div className="container-x relative">
        <Fade from="up">
          <p className="eyebrow mb-10 text-white/70 before:bg-royal">Our approach</p>
        </Fade>
        <ScrollHighlight
          className="max-w-5xl font-display text-3xl leading-[1.25] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
          text="Every rep, every session, every goal — coached with purpose in a space built for progress. No shortcuts. No guesswork. Just stronger, week after week."
          accent={["purpose", "progress.", "stronger,"]}
        />
      </div>
    </PortalSection>
  );
}
