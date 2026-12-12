import { Star } from "lucide-react";

/** Zvezdice za prikaz ocene (1–5, i polovine zaokružene). */
export function Stars({ value, size = 16, className = "" }: { value: number; size?: number; className?: string }) {
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Ocena ${value} od 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} strokeWidth={1.6} className={i <= full ? "fill-[#c8643b] text-[#c8643b]" : "text-[#c8643b]/40"} />
      ))}
    </span>
  );
}
