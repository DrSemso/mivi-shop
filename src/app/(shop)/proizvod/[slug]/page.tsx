import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, Repeat, Truck } from "lucide-react";
import { getGroups, getProductBySlug, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { Price } from "@/components/price";
import { AddToCart } from "@/components/add-to-cart";
import { MetaViewContent } from "@/components/meta-pixel";
import { Gallery } from "@/components/gallery";
import { SizeChartTable } from "@/components/size-chart";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { money } from "@/lib/format";
import { SITE_URL } from "@/lib/env";
import { totalStock } from "@/lib/types";
import { shop } from "@/shop.config";
import { getProductReviews } from "@/lib/reviews";
import { Stars } from "@/components/stars";
import { date } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  const description = (p.description ?? `${p.title} za dečake.`).replace(/\s+/g, " ").slice(0, 155);
  return {
    title: p.title,
    description,
    alternates: { canonical: `/proizvod/${p.slug}` },
    openGraph: { title: p.title, description, url: `/proizvod/${p.slug}`, images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function Page({ params }: P) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const related = (await getProducts({ age: p.age_groups[0], excludeId: p.id, limit: 4 })).items;
  const [groups, reviews] = await Promise.all([getGroups(), getProductReviews(p.id)]);
  const ageLabel = (s: string) => groups.ages.find((g) => g.slug === s)?.label;
  const occasionLabel = (s: string) => groups.occasions.find((g) => g.slug === s)?.label;
  const inStock = totalStock(p) > 0;
  const age = p.age_groups.find((s) => ageLabel(s));

  const details = [
    ["Boja", p.color],
    ["Materijal", p.material],
    ["Održavanje", p.care],
    ["Uzrast", p.age_groups.map(ageLabel).filter(Boolean).join(", ") || null],
    ["Prilika", p.occasions.map(occasionLabel).filter(Boolean).join(", ") || null],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <div className="container-x py-8">
      <MetaViewContent id={p.id} title={p.title} price={Number(p.price)} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.title,
            description: p.description ?? undefined,
            image: p.images.length ? p.images : undefined,
            brand: { "@type": "Brand", name: shop.name },
            color: p.color ?? undefined,
            material: p.material ?? undefined,
            category: p.category?.name,
            ...(reviews.count
              ? {
                  aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.avg, reviewCount: reviews.count, bestRating: 5, worstRating: 1 },
                  review: reviews.items.slice(0, 10).map((r) => ({
                    "@type": "Review",
                    author: { "@type": "Person", name: r.name },
                    datePublished: r.created_at.slice(0, 10),
                    reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
                    ...(r.body ? { reviewBody: r.body } : {}),
                  })),
                }
              : {}),
            offers: {
              "@type": "Offer",
              url: `${SITE_URL}/proizvod/${p.slug}`,
              priceCurrency: "RSD",
              price: p.price,
              availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          },
          breadcrumbJsonLd([
            { name: "Početna", path: "/" },
            ...(age ? [{ name: ageLabel(age)!, path: `/uzrast/${age}` }] : []),
            { name: p.title },
          ]),
        ]}
      />
      <nav className="text-[13px] text-muted" aria-label="Putanja">
        <Link href="/" className="hover:text-ink">Početna</Link>
        {age && <> / <Link href={`/uzrast/${age}`} className="hover:text-ink">{ageLabel(age)}</Link></>}
        {p.category && <> / <Link href={`/kategorija/${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link></>}
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <Gallery images={p.images} title={p.title} video={p.video} />

        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          {p.is_new && <p className="eyebrow">Novo</p>}
          <h1 className="h-display mt-1 text-[30px] leading-tight sm:text-[36px]">{p.title}</h1>
          {reviews.count > 0 && (
            <a href="#recenzije" className="mt-2 inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink">
              <Stars value={reviews.avg} /> {reviews.avg.toLocaleString("sr-Latn-RS")} · {reviews.count} {reviews.count === 1 ? "ocena" : reviews.count < 5 ? "ocene" : "ocena"}
            </a>
          )}
          <Price price={p.price} compare={p.compare_at_price} className="mt-3 text-[20px]" />
          {p.color && <p className="mt-1 text-[14px] text-muted">Boja: {p.color}</p>}

          <div className="mt-7"><AddToCart p={p} /></div>

          <ul className="mt-7 space-y-2.5 rounded-[12px] bg-surface p-5 text-[14px]">
            <li className="flex gap-3"><Banknote size={18} className="mt-0.5 shrink-0 text-accent" /> Plaćanje pouzećem, kad paket stigne</li>
            <li className="flex gap-3"><Truck size={18} className="mt-0.5 shrink-0 text-accent" /> Dostava {shop.shipping.deliveryTime}, besplatna preko {money(shop.shipping.freeFrom)}</li>
            <li className="flex gap-3"><Repeat size={18} className="mt-0.5 shrink-0 text-accent" /> Zamena veličine u roku od {shop.shipping.exchangeDays} dana</li>
          </ul>

          {p.description && (
            <div className="mt-8">
              <h2 className="font-serif text-[20px] font-semibold text-navy">Opis</h2>
              <div className="prose-shop mt-2 text-[15px]">{p.description.split(/\n\s*\n/).map((t, i) => <p key={i}>{t}</p>)}</div>
            </div>
          )}

          {details.length > 0 && (
            <dl className="mt-8 divide-y divide-line border-y border-line text-[14px]">
              {details.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-3 py-2.5"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          )}

          {p.size_chart && (
            <div className="mt-8" id="mere">
              <h2 className="font-serif text-[20px] font-semibold text-navy">Tabela mera</h2>
              <p className="mb-3 mt-1 text-[13.5px] text-muted">Mere ovog modela u centimetrima.</p>
              <SizeChartTable chart={p.size_chart} />
            </div>
          )}
        </div>
      </div>

      {reviews.count > 0 && (
        <section id="recenzije" className="mt-20 scroll-mt-24">
          <div className="flex flex-wrap items-end gap-4">
            <h2 className="h-display text-[28px]">Utisci kupaca</h2>
            <p className="flex items-center gap-2 pb-1 text-[15px] text-muted"><Stars value={reviews.avg} size={18} /> {reviews.avg.toLocaleString("sr-Latn-RS")} od 5 · {reviews.count} {reviews.count === 1 ? "ocena" : reviews.count < 5 ? "ocene" : "ocena"}</p>
          </div>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.items.map((r) => (
              <li key={r.id} className="rounded-[12px] border border-line bg-card p-5">
                <Stars value={r.rating} size={15} />
                {r.body && <p className="mt-2 text-[15px]">{r.body}</p>}
                <p className="mt-3 text-[13px] text-muted">{r.name} · {date(r.created_at)}{r.size ? ` · veličina ${r.size}` : ""} · Proverena kupovina</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="h-display text-[28px]">Uz ovo lepo ide</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
