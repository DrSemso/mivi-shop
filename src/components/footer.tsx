import Link from "next/link";
import { Logo } from "./logo";
import { shop } from "@/shop.config";
import { getGroups } from "@/lib/data";
import { getContent } from "@/lib/content";
import { trackingOn } from "@/lib/tracking";
import { CookieSettings } from "./cookie-consent";

export async function Footer() {
  const [{ ages }, c] = await Promise.all([getGroups(), getContent()]);
  const k = c.contact;
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 bg-dark text-on-dark">
      <div className="container-x grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="[&_.logo-ink]:fill-[var(--on-dark)]"><Logo withTagline className="h-24 w-auto" /></div>
          <p className="max-w-[260px] text-[14px] opacity-80">{c.footerText}</p>
        </div>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] opacity-70">Kupovina</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            {ages.map((a) => <li key={a.slug}><Link href={`/uzrast/${a.slug}`} className="hover:underline">{a.label}</Link></li>)}
            <li><Link href="/novo" className="hover:underline">Novo</Link></li>
            <li><Link href="/akcija" className="hover:underline">Akcija</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] opacity-70">Pomoć</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            <li><Link href="/dostava-i-placanje" className="hover:underline">Dostava i plaćanje</Link></li>
            <li><Link href="/vodic-za-velicine" className="hover:underline">Vodič za veličine</Link></li>
            <li><Link href="/cesta-pitanja" className="hover:underline">Česta pitanja</Link></li>
            <li><Link href="/nalog" className="hover:underline">Moj nalog</Link></li>
            {trackingOn && <li><Link href="/politika-privatnosti" className="hover:underline">Politika privatnosti</Link></li>}
            {trackingOn && <li><CookieSettings /></li>}
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] opacity-70">Kontakt</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            {k.email && <li><a href={`mailto:${k.email}`} className="hover:underline">{k.email}</a></li>}
            {k.phone && <li><a href={`tel:${k.phone.replace(/\s/g, "")}`} className="hover:underline">{k.phone}</a></li>}
            {k.whatsapp && <li><a href={`https://wa.me/${k.whatsapp}`} className="hover:underline">WhatsApp</a></li>}
            {k.instagram && <li><a href={k.instagram} className="hover:underline">Instagram</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-on-dark/15">
        <div className="container-x flex flex-col gap-2 py-5 text-[12.5px] opacity-70 sm:flex-row sm:justify-between">
          <span>© {year} {shop.name}. Sva prava zadržana.</span>
          <span>Plaćanje pouzećem · Dostava širom Srbije</span>
        </div>
      </div>
    </footer>
  );
}
