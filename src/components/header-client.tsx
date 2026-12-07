"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./logo";
import { ThemeSwitch } from "./theme-switch";
import { useCart } from "./cart";

type Cat = { name: string; slug: string };
type Age = { slug: string; label: string; range: string | null };
type Occ = { slug: string; label: string };

export function HeaderClient({ categories, ages, occasions }: { categories: Cat[]; ages: Age[]; occasions: Occ[] }) {
  const { count } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  function search(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/pretraga?q=${encodeURIComponent(q.trim())}`);
  }

  const navLink = "flex items-center gap-1 py-5 text-[14.5px] font-medium hover:text-accent";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-2 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Meni" className="-ml-2 p-2"><Menu size={22} /></button>
          <button onClick={() => setSearchOpen((v) => !v)} aria-label="Pretraga" className="p-2"><Search size={20} /></button>
        </div>

        <Link href="/" aria-label="Mivi, početna" className="shrink-0"><Logo className="h-9 w-auto lg:h-10" /></Link>

        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex" aria-label="Glavni meni">
          {ages.map((a) => (
            <div key={a.slug} className="group relative">
              <Link href={`/uzrast/${a.slug}`} className={navLink}>{a.label} <ChevronDown size={14} className="opacity-60" /></Link>
              <div className="invisible absolute left-1/2 top-full z-50 w-[440px] -translate-x-1/2 rounded-b-[12px] border border-line bg-card p-6 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <p className="eyebrow">{a.range}</p>
                <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5">
                  <Link href={`/uzrast/${a.slug}`} className="text-[14px] font-semibold hover:text-accent">Sve za uzrast</Link>
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/uzrast/${a.slug}?vrsta=${c.slug}`} className="text-[14px] hover:text-accent">{c.name}</Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <div className="group relative">
            <span className={navLink + " cursor-default"} tabIndex={0}>Prilike <ChevronDown size={14} className="opacity-60" /></span>
            <div className="invisible absolute left-1/2 top-full z-50 w-[240px] -translate-x-1/2 rounded-b-[12px] border border-line bg-card p-5 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="grid gap-1.5">
                {occasions.map((o) => <Link key={o.slug} href={`/prilika/${o.slug}`} className="text-[14px] hover:text-accent">{o.label}</Link>)}
              </div>
            </div>
          </div>
          <Link href="/novo" className={navLink}>Novo</Link>
          <Link href="/akcija" className={navLink + " text-accent"}>Akcija</Link>
        </nav>

        <div className="flex items-center gap-1">
          <button onClick={() => setSearchOpen((v) => !v)} aria-label="Pretraga" className="hidden p-2 lg:block"><Search size={20} /></button>
          <ThemeSwitch className="hidden sm:grid" />
          <Link href="/nalog" aria-label="Moj nalog" className="hidden p-2 sm:block"><User size={20} /></Link>
          <Link href="/korpa" aria-label={`Korpa, ${count} kom.`} className="relative -mr-2 p-2">
            <ShoppingBag size={21} />
            {count > 0 && <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-ink">{count}</span>}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={search} className="container-x pb-4">
          <div className="flex gap-2">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Šta tražite? npr. košulja, pidžama" className="input" aria-label="Pretraga" />
            <button className="btn btn-dark">Traži</button>
          </div>
        </form>
      )}

      {open && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Meni">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-[360px] overflow-y-auto bg-paper p-6">
            <div className="flex items-center justify-between">
              <Logo className="h-8 w-auto" />
              <button onClick={() => setOpen(false)} aria-label="Zatvori meni" className="-mr-2 p-2"><X size={22} /></button>
            </div>
            <nav className="mt-6 space-y-6" aria-label="Meni">
              <div className="space-y-2.5">
                {ages.map((a) => (
                  <Link key={a.slug} href={`/uzrast/${a.slug}`} className="flex items-baseline justify-between border-b border-line pb-2.5">
                    <span className="font-serif text-[20px] font-semibold text-navy">{a.label}</span>
                    <span className="text-[12.5px] text-muted">{a.range}</span>
                  </Link>
                ))}
              </div>
              <div>
                <p className="eyebrow">Prilike</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {occasions.map((o) => <Link key={o.slug} href={`/prilika/${o.slug}`} className="chip">{o.label}</Link>)}
                </div>
              </div>
              <div>
                <p className="eyebrow">Vrste</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {categories.map((c) => <Link key={c.slug} href={`/kategorija/${c.slug}`} className="chip">{c.name}</Link>)}
                </div>
              </div>
              <div className="grid gap-2.5 text-[15px]">
                <Link href="/novo">Novo</Link>
                <Link href="/akcija" className="text-accent">Akcija</Link>
                <Link href="/nalog">Moj nalog</Link>
                <Link href="/dostava-i-placanje">Dostava i plaćanje</Link>
                <Link href="/vodic-za-velicine">Vodič za veličine</Link>
              </div>
              <div className="flex items-center gap-2 text-[14px] text-muted"><ThemeSwitch /> Svetla / tamna tema</div>
            </nav>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
