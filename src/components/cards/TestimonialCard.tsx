import { Quote } from "lucide-react";
import { StarRating } from "@/components/common/StarRating";
import { SmartImage } from "@/components/common/SmartImage";
import type { TestimonialItem } from "@/types";

export function TestimonialCard({ t }: { t: TestimonialItem }) {
  const initials = t.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-line bg-white p-8">
      <div className="flex items-center justify-between">
        <StarRating rating={t.rating} />
        <Quote className="size-8 text-ice" fill="currentColor" aria-hidden />
      </div>
      <blockquote className="mt-6 flex-1 text-[17px] leading-relaxed text-navy">“{t.quote}”</blockquote>
      <figcaption className="mt-8 flex items-center gap-4 border-t border-line pt-6">
        {t.image ? (
          <SmartImage src={t.image} alt={t.name} width={48} height={48} className="size-12 rounded-full object-cover" />
        ) : (
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-ice font-display font-bold text-royal" aria-hidden>
            {initials}
          </span>
        )}
        <div>
          <p className="font-semibold text-navy">{t.name}</p>
          {t.role && <p className="text-sm text-muted">{t.role}</p>}
        </div>
      </figcaption>
    </figure>
  );
}
