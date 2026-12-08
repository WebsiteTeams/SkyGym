import { SmartImage } from "@/components/common/SmartImage";
import { Icon } from "@/components/common/Icon";
import type { FacilityItem } from "@/types";

/** Image-led facility tile with title overlay. */
export function FacilityCard({ facility, index }: { facility: FacilityItem; index: number }) {
  return (
    <article className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-navy sm:aspect-[3/4]">
      {facility.image && (
        <SmartImage
          src={facility.image}
          alt={`${facility.title} at SKY Gym`}
          fill
          draggable={false}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
          className="-z-10 object-cover transition-transform duration-[1200ms] ease-premium group-hover:scale-110"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/40 to-transparent" aria-hidden />
      <div className="p-7">
        <div className="mb-4 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-royal text-white">
            <Icon name={facility.icon} className="size-5" />
          </span>
          <span className="font-display text-sm font-bold text-white/50">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <h3 className="text-2xl font-bold text-white">{facility.title}</h3>
        <div className="grid transition-[grid-template-rows,opacity] duration-500 ease-premium lg:grid-rows-[0fr] lg:opacity-0 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
          <p className="mt-2 line-clamp-3 overflow-hidden text-[15px] leading-relaxed text-white/75">{facility.description}</p>
        </div>
        <span className="mt-5 block h-px w-12 bg-royal transition-all duration-500 ease-premium group-hover:w-24" aria-hidden />
      </div>
    </article>
  );
}
