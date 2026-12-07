import Link from "next/link";
import { ArrowRight, Banknote, Repeat, Ruler, Truck } from "lucide-react";
import { getProducts } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { shop } from "@/shop.config";

export const revalidate = 300;

const ageColors = ["bg-sand/60", "bg-olive/20", "bg-navy/12"];
const icons = [Banknote, Truck, Repeat, Ruler];

export default async function Home() {
  const [featured, fresh] = await Promise.all([getProducts({ featured: true, limit: 8 }), getProducts({ isNew: true, limit: 4 })]);
  return (
    <>
      <section className="bg-surface">
        <div className="container-x grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="eyebrow">{shop.hero.eyebrow}</p>
            <h1 className="h-display mt-3 text-[40px] leading-[1.05] sm:text-[56px]">{shop.hero.title}</h1>
            <p className="mt-5 max-w-[500px] text-[16.5px] text-muted">{shop.hero.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={shop.hero.primary.href} className="btn btn-accent px-6 py-3.5">{shop.hero.primary.label}</Link>
              <Link href={shop.hero.secondary.href} className="btn btn-outline px-6 py-3.5">{shop.hero.secondary.label}</Link>
            </div>
            <p className="mt-5 text-[13px] text-muted">Dostava širom Srbije · Plaćanje pouzećem</p>
          </div>
          <div className="relative hidden aspect-[5/4] overflow-hidden rounded-[18px] bg-sand/50 md:block">
            {/* Mesto za fotografiju sezone (dete u pokretu, prirodno svetlo). */}
            <div className="absolute inset-0 grid place-items-center p-10 text-center">
              <div>
                <svg viewBox="0 0 200 200" className="mx-auto w-44" aria-hidden>
                  <path d="M100 30 L100 140 L45 140 Z" fill="var(--accent)" />
                  <path d="M110 55 L110 140 L150 140 Z" fill="var(--card)" />
                  <path d="M35 150 L165 150 L148 175 L52 175 Z" fill="var(--navy)" />
                  <path d="M25 188 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="var(--olive)" strokeWidth="4" strokeLinecap="round" />
                </svg>
                <p className="mt-6 font-serif text-[22px] text-navy">Ovde ide fotografija kolekcije</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h-display text-[30px] sm:text-[36px]">Kupujte po uzrastu</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {shop.ageGroups.map((a, i) => (
            <Link key={a.slug} href={`/uzrast/${a.slug}`} className={`group flex min-h-[220px] flex-col justify-between rounded-[14px] p-7 ${ageColors[i]}`}>
              <div>
                <p className="text-[13px] font-semibold text-olive">{a.range}</p>
                <h3 className="mt-1 font-serif text-[30px] font-semibold text-navy">{a.label}</h3>
                <p className="mt-2 max-w-[260px] text-[14.5px] text-muted">{a.text}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold group-hover:text-accent">Pogledaj <ArrowRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x">
        <h2 className="h-display text-[26px]">Za svaku priliku</h2>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {shop.occasions.map((o) => <Link key={o.slug} href={`/prilika/${o.slug}`} className="chip px-5 py-2.5 text-[15px]">{o.label}</Link>)}
        </div>
      </section>

      {featured.items.length > 0 && (
        <section className="container-x py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h-display text-[30px] sm:text-[36px]">Najprodavanije</h2>
            <Link href="/proizvodi?sort=popularno" className="text-[14px] link">Sve</Link>
          </div>
          <div className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {featured.items.map((p) => <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-auto"><ProductCard p={p} /></div>)}
          </div>
        </section>
      )}

      <section className="bg-surface">
        <div className="container-x grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {shop.advantages.map((a, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div key={a.title}>
                <Icon size={26} className="text-accent" strokeWidth={1.6} />
                <h3 className="mt-3 font-serif text-[19px] font-semibold text-navy">{a.title}</h3>
                <p className="mt-1 text-[14.5px] text-muted">{a.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {fresh.items.length > 0 && (
        <section className="container-x py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h-display text-[30px] sm:text-[36px]">Stiglo je novo</h2>
            <Link href="/novo" className="text-[14px] link">Sve novo</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4">
            {fresh.items.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
