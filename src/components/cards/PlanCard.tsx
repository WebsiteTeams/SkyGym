import { Check } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { EnquiryDialog } from "@/components/forms/EnquiryDialog";
import type { Plan } from "@/types";

export function PlanCard({ plan, planNames }: { plan: Plan; planNames: string[] }) {
  const price = formatPrice(plan.price, plan.currency);
  const f = plan.featured;
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-2xl border p-8 transition-all duration-500 ease-premium",
        f ? "border-royal bg-royal text-white shadow-[0_30px_60px_-24px_rgba(32,72,245,0.6)] lg:-translate-y-4" : "border-line bg-white hover:-translate-y-1 hover:border-royal/40 hover:shadow-[0_24px_48px_-24px_rgba(23,28,43,0.18)]",
      )}
    >
      {f && (
        <span className="absolute -top-3 left-8 rounded-full bg-navy px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
          Recommended
        </span>
      )}
      <p className={cn("text-xs font-semibold uppercase tracking-[0.2em]", f ? "text-white/75" : "text-royal")}>{plan.duration}</p>
      <h3 className={cn("mt-3 text-2xl font-extrabold", f && "text-white")}>{plan.name}</h3>

      <div className={cn("mt-6 border-b pb-6", f ? "border-white/20" : "border-line")}>
        {price ? (
          <p className="flex items-baseline gap-2">
            <span className={cn("font-display text-4xl font-extrabold tracking-tight", f ? "text-white" : "text-navy")}>{price}</span>
            {plan.priceNote && <span className={cn("text-sm", f ? "text-white/70" : "text-muted")}>{plan.priceNote}</span>}
          </p>
        ) : (
          <p>
            <span className={cn("font-display text-2xl font-extrabold", f ? "text-white" : "text-navy")}>Price on enquiry</span>
            <span className={cn("mt-1 block text-sm", f ? "text-white/70" : "text-muted")}>Contact us for current rates and offers</span>
          </p>
        )}
        {plan.description && <p className={cn("mt-4 text-[15px] leading-relaxed", f ? "text-white/80" : "text-body")}>{plan.description}</p>}
      </div>

      <ul className="mt-6 mb-8 flex-1 space-y-3.5">
        {plan.benefits.map((b) => (
          <li key={b} className="flex gap-3 text-[15px]">
            <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full", f ? "bg-white/15" : "bg-ice")}>
              <Check className={cn("size-3.5", f ? "text-white" : "text-royal")} strokeWidth={3} aria-hidden />
            </span>
            <span className={f ? "text-white/90" : ""}>{b}</span>
          </li>
        ))}
      </ul>
      <EnquiryDialog plan={plan.name} planNames={planNames} featured={f} />
    </article>
  );
}
