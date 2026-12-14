import { getContent } from "@/lib/content";
import Link from "next/link";
import { ArrowRight, Banknote, Repeat, Ruler, Truck } from "lucide-react";
import { getGroups, getProducts } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { shop } from "@/shop.config";

export const revalidate = 300;

const ageColors = ["bg-sand/60", "bg-olive/20", "bg-navy/12"];
const ageCols: Record<number, string> = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };
// Slike za kartice uzrasta (public/uzrasti). Uzrast bez slike dobija običnu obojenu karticu.
// Fotografije klijenta (njihovi artikli). pos = deo slike koji ostaje u kadru.
const ageImages: Record<string, { src: string; pos: string }> = {
  "9-24-meseca": { src: "/uzrasti/9-24-meseca-mivi.webp", pos: "50% 85%" },
  "2-5-godina": { src: "/uzrasti/2-5-godina-mivi.webp", pos: "45% 55%" },
  "3-6-godina": { src: "/uzrasti/3-6-godina-mivi.webp", pos: "50% 52%" },
};
const icons = [Banknote, Truck, Repeat, Ruler];

export default async function Home() {
  const [featured, fresh, { ages }, c] = await Promise.all([getProducts({ featured: true, limit: 8 }), getProducts({ isNew: true, limit: 4 }), getGroups(), getContent()]);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.hero.image} alt={c.hero.imageAlt} className="absolute inset-0 -z-10 h-full w-full object-cover object-[80%_15%] md:object-[70%_15%]" fetchPriority="high" />
        {/* Zatamnjenje iza teksta: na telefonu odozdo, na većem ekranu s leva. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#15202e]/90 via-[#15202e]/45 to-transparent md:bg-gradient-to-r md:from-[#15202e]/80 md:via-[#15202e]/35 md:to-transparent" />
        <div className="container-x flex min-h-[580px] items-end pb-10 pt-48 sm:min-h-[620px] md:min-h-[600px] md:items-center md:py-24 lg:min-h-[660px]">
          <div className="max-w-[560px] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.16em] text-sand">{c.hero.eyebrow}</p>
            <h1 className="mt-3 font-serif text-[40px] font-semibold leading-[1.05] tracking-[-0.01em] text-white sm:text-[56px]">{c.hero.title}</h1>
            <p className="mt-5 max-w-[500px] text-[16.5px] text-white/90">{c.hero.text}</p>
            <div className="mt-8 flex flex-wrap gap-3 [text-shadow:none]">
              <Link href={shop.hero.primary.href} className="btn btn-accent px-6 py-3.5">{c.hero.primaryLabel}</Link>
              <Link href={shop.hero.secondary.href} className="btn border border-white/80 px-6 py-3.5 text-white hover:bg-white hover:text-navy">{c.hero.secondaryLabel}</Link>
            </div>
            <p className="mt-5 text-[13px] text-white/80">Dostava širom Srbije · Plaćanje pouzećem</p>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h-display text-[30px] sm:text-[36px]">Kupujte po uzrastu</h2>
        </div>
        <div className={`mt-8 grid grid-cols-1 gap-4 ${ageCols[ages.length] ?? "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {ages.map((a, i) => {
            const img = ageImages[a.slug];
            if (!img) return (
              <Link key={a.slug} href={`/uzrast/${a.slug}`} className={`group flex min-h-[280px] flex-col justify-between rounded-[14px] p-7 sm:min-h-[340px] ${ageColors[i % ageColors.length]}`}>
                <div>
                  <p className="text-[13px] font-semibold text-olive">{a.range}</p>
                  <h3 className="mt-1 font-serif text-[30px] font-semibold text-navy">{a.label}</h3>
                  <p className="mt-2 max-w-[260px] text-[14.5px] text-muted">{a.text}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold group-hover:text-accent">Pogledaj <ArrowRight size={16} /></span>
              </Link>
            );
            return (
              <Link key={a.slug} href={`/uzrast/${a.slug}`} className="group relative isolate flex min-h-[440px] flex-col justify-end overflow-hidden rounded-[14px] bg-navy p-6 sm:aspect-[4/5] sm:min-h-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt="" loading="lazy" style={{ objectPosition: img.pos }} className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#15202e]/85 via-[#15202e]/30 via-20% to-transparent to-40%" />
                <div className="text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]">
                  <p className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-sand">{a.range}</p>
                  <h3 className="mt-1 font-serif text-[30px] font-semibold text-white">{a.label}</h3>
                  <span className="mt-2 inline-flex items-center gap-2 text-[14px] font-semibold text-white group-hover:text-sand">Pogledaj <ArrowRight size={16} /></span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {featured.items.length > 0 && (
        <section className="container-x pb-16">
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
        <div className="container-x grid grid-cols-1 gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {c.advantages.map((a, i) => {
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

      {c.contact.instagram && c.instagram.posts.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="container-x py-16">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <a href={c.contact.instagram} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent hover:underline">
                  <InstagramIcon size={16} /> {igHandle(c.contact.instagram)}
                </a>
                <h2 className="mt-2 h-display text-[30px] sm:text-[36px]">{c.instagram.title}</h2>
                {c.instagram.text && <p className="mt-2 max-w-[520px] text-[15px] text-muted">{c.instagram.text}</p>}
              </div>
              <a href={c.contact.instagram} target="_blank" rel="noopener" className="btn btn-dark shrink-0 px-5 py-3"><InstagramIcon size={17} /> Zapratite nas</a>
            </div>
            <div className={`mt-8 grid grid-cols-2 gap-2 sm:gap-3 ${c.instagram.posts.length >= 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              {c.instagram.posts.map((src, i) => (
                <a key={src + i} href={c.contact.instagram} target="_blank" rel="noopener" aria-label={`Objava ${i + 1} na Instagramu`} className="group relative block overflow-hidden rounded-[10px] bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 grid place-items-center bg-navy/0 text-white opacity-0 transition group-hover:bg-navy/35 group-hover:opacity-100">
                    <InstagramIcon size={30} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function igHandle(url: string) {
  const m = url.match(/instagram\.com\/([^/?#]+)/i);
  return m ? "@" + m[1] : "Instagram";
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}
