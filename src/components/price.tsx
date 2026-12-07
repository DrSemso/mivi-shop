import { money } from "@/lib/format";

export function Price({ price, compare, className = "" }: { price: number; compare?: number | null; className?: string }) {
  const sale = compare != null && compare > price;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={sale ? "font-semibold text-accent" : "font-semibold"}>{money(price)}</span>
      {sale && <s className="text-[0.85em] text-muted">{money(compare!)}</s>}
    </span>
  );
}
