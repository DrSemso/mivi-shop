"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Pencil, Plus, ShoppingBag } from "lucide-react";

type Bar = { admin: boolean; edit?: { label: string; href: string } | null; extra?: { label: string; href: string } | null; newOrders?: number };

/** Traka kao na WordPressu: vidi je samo prijavljen admin. Kupci ne šalju nikakav zahtev (nemaju sesiju). */
export function AdminBar({ demo = false }: { demo?: boolean }) {
  const path = usePathname();
  const [bar, setBar] = useState<Bar | null>(null);

  useEffect(() => {
    if (!demo && !/(^|;\s*)sb-[^=]*-auth-token/.test(document.cookie)) return setBar(null);
    let live = true;
    fetch(`/api/admin-bar?path=${encodeURIComponent(path)}`, { cache: "no-store" })
      .then((r) => r.json() as Promise<Bar>)
      .then((b) => live && setBar(b.admin ? b : null))
      .catch(() => live && setBar(null));
    return () => { live = false; };
  }, [path, demo]);

  if (!bar) return null;
  const item = "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1 hover:bg-white/10";
  return (
    <div className="bg-[#111a26] text-[13px] text-white">
      <div className="container-x flex h-10 items-center gap-1 overflow-x-auto whitespace-nowrap">
        <Link href="/admin" className={`${item} font-semibold`}><LayoutDashboard size={15} /> <span className="hidden sm:inline">Mivi</span> admin</Link>
        {bar.edit && <Link href={bar.edit.href} className={`${item} bg-white/10 font-semibold text-[#f3c9b4]`}><Pencil size={14} /> {bar.edit.label}</Link>}
        {bar.extra && <Link href={bar.extra.href} className={item}>{bar.extra.label}</Link>}
        <Link href="/admin/proizvodi/novi" className={item}><Plus size={15} /> <span className="hidden sm:inline">Novi proizvod</span></Link>
        <Link href="/admin/narudzbe" className={`${item} ml-auto`}>
          <ShoppingBag size={15} /> <span className="hidden sm:inline">Porudžbine</span>
          {!!bar.newOrders && <span className="rounded-full bg-[#c8643b] px-1.5 text-[11.5px] font-bold leading-[18px]">{bar.newOrders}</span>}
        </Link>
      </div>
    </div>
  );
}
