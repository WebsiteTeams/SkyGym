import { Award, UserRound } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";
import { InstagramIcon } from "@/components/common/SocialIcons";
import type { TrainerItem } from "@/types";

export function TrainerCard({ trainer, detailed = false }: { trainer: TrainerItem; detailed?: boolean }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-500 hover:shadow-[0_24px_48px_-24px_rgba(23,28,43,0.2)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist">
        {trainer.image ? (
          <SmartImage
            src={trainer.image}
            alt={`${trainer.name}, ${trainer.specialisation} coach at SKY Gym`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <UserRound className="size-20 text-royal/30" strokeWidth={1.25} aria-hidden />
          </div>
        )}
        {trainer.experience && (
          <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy shadow-sm">
            {trainer.experience}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-royal">{trainer.specialisation}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <h3 className="text-xl font-bold">{trainer.name}</h3>
          {trainer.instagram && (
            <a href={trainer.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${trainer.name} on Instagram`} className="text-muted hover:text-royal">
              <InstagramIcon className="size-5" />
            </a>
          )}
        </div>
        {trainer.bio && <p className={`mt-3 text-[15px] leading-relaxed ${detailed ? "" : "line-clamp-3"}`}>{trainer.bio}</p>}
        {trainer.qualifications.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-line pt-4">
            {(detailed ? trainer.qualifications : trainer.qualifications.slice(0, 2)).map((q) => (
              <li key={q} className="flex gap-2 text-sm">
                <Award className="mt-0.5 size-4 shrink-0 text-royal" aria-hidden />
                {q}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
