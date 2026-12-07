import Link from "next/link";
import { ProductImage } from "./product-image";
import { Price } from "./price";
import { totalStock, type Product } from "@/lib/types";

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const sale = p.compare_at_price != null && p.compare_at_price > p.price;
  const out = totalStock(p) === 0;
  return (
    <Link href={`/proizvod/${p.slug}`} className="group block">
      <div className="relative">
        <ProductImage src={p.images[0]} alt={p.title} priority={priority} className="transition-transform duration-300 group-hover:scale-[1.01]" />
        {p.images[1] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[1]} alt="" loading="lazy" className="absolute inset-0 hidden h-full w-full rounded-[10px] object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {sale && <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11.5px] font-semibold text-accent-ink">-{Math.round((1 - p.price / p.compare_at_price!) * 100)}%</span>}
          {p.is_new && <span className="rounded-full bg-card px-2.5 py-0.5 text-[11.5px] font-semibold text-navy">Novo</span>}
          {out && <span className="rounded-full bg-ink/75 px-2.5 py-0.5 text-[11.5px] font-semibold text-paper">Rasprodato</span>}
        </div>
      </div>
      <div className="mt-3 space-y-0.5">
        <h3 className="text-[14.5px] font-medium leading-snug group-hover:underline group-hover:underline-offset-4">{p.title}</h3>
        {p.color && <p className="text-[13px] text-muted">{p.color}</p>}
        <Price price={p.price} compare={p.compare_at_price} className="text-[14.5px]" />
      </div>
    </Link>
  );
}
