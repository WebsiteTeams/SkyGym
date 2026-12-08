import { Star } from "lucide-react";

export function StarRating({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <div className={`flex items-center gap-0.5 ${className}`} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden className={`size-4 ${i <= rating ? "fill-royal text-royal" : "text-line"}`} strokeWidth={1.5} />
      ))}
    </div>
  );
}
