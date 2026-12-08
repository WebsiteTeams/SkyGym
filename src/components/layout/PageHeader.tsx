import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";
import { KenBurns, TextReveal } from "@/components/common/Motion";
import { Reveal } from "@/components/common/Reveal";

/** Inner-page hero banner with a photograph, title and breadcrumb. */
export function PageHeader({
  eyebrow,
  title,
  intro,
  image,
  imageAlt,
  crumb,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  image: string;
  imageAlt: string;
  crumb: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy pt-20">
      <KenBurns className="absolute inset-0 -z-10">
        <SmartImage src={image} alt={imageAlt} fill priority sizes="100vw" className="object-cover opacity-45" />
      </KenBurns>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/80 to-navy/30" aria-hidden />
      <div className="container-x py-20 sm:py-24 lg:py-28 short:py-8">
        <nav aria-label="Breadcrumb" className="mb-6 short:mb-3">
          <ol className="flex items-center gap-2 text-sm text-white/60">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-4" />
            </li>
            <li aria-current="page" className="text-white">
              {crumb}
            </li>
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow mb-4 text-white/80 before:bg-royal short:mb-2">{eyebrow}</p>}
        <TextReveal lines={[{ text: title }]} delay={0.1} className="heading-xl max-w-3xl text-white" />
        {intro && (
          <Reveal delay={0.45} y={14}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 short:mt-3 short:text-base">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
