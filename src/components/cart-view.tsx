"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "./cart";
import { ProductImage } from "./product-image";
import { FreeShippingBar } from "./free-shipping-bar";
import { money, shippingFor } from "@/lib/format";

export function CartView() {
  const { lines, subtotal, setQty, remove } = useCart();
  if (!lines.length) {
    return (
      <div className="rounded-[12px] bg-surface p-10 text-center">
        <p className="font-serif text-[24px] text-navy">Korpa je prazna.</p>
        <Link href="/proizvodi" className="btn btn-accent mt-6">Pogledajte kolekciju</Link>
      </div>
    );
  }
  const shipping = shippingFor(subtotal);
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-4 py-5">
            <Link href={`/proizvod/${l.slug}`} className="w-24 shrink-0"><ProductImage src={l.image} alt={l.title} /></Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/proizvod/${l.slug}`} className="font-medium hover:underline">{l.title}</Link>
                  <p className="text-[13.5px] text-muted">Veličina: {l.size}</p>
                </div>
                <p className="shrink-0 font-semibold">{money(l.price * l.quantity)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-[8px] border border-line">
                  <button onClick={() => setQty(l.key, l.quantity - 1)} aria-label="Manje" className="p-2"><Minus size={15} /></button>
                  <span className="w-8 text-center tabular-nums">{l.quantity}</span>
                  <button onClick={() => setQty(l.key, l.quantity + 1)} disabled={l.quantity >= l.maxQty} aria-label="Više" className="p-2 disabled:opacity-30"><Plus size={15} /></button>
                </div>
                <button onClick={() => remove(l.key)} className="inline-flex items-center gap-1.5 text-[13.5px] text-muted hover:text-danger"><Trash2 size={15} /> Ukloni</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <FreeShippingBar subtotal={subtotal} />
        <div className="rounded-[12px] border border-line bg-card p-5">
          <dl className="space-y-2 text-[14.5px]">
            <div className="flex justify-between"><dt>Proizvodi</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Dostava</dt><dd>{shipping ? money(shipping) : "besplatna"}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-[16px] font-semibold"><dt>Ukupno</dt><dd>{money(subtotal + shipping)}</dd></div>
          </dl>
          <Link href="/narudzba" className="btn btn-accent mt-5 w-full py-3.5">Nastavi na porudžbinu</Link>
          <p className="mt-3 text-center text-[13px] text-muted">Plaćanje pouzećem, kad paket stigne.</p>
        </div>
      </aside>
    </div>
  );
}
