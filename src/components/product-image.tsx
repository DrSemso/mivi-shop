import { Shirt } from "lucide-react";

// Fotografija proizvoda u razmeri 4:5. Bez slike prikazuje mirnu podlogu sa ikonicom.
export function ProductImage({ src, alt, className = "", priority = false }: { src?: string | null; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden rounded-[10px] bg-surface-2 ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-navy/25" aria-hidden>
          <Shirt size={56} strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
}
