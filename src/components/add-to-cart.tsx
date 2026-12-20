"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import { useCart } from "./cart";
import { SizeChartTable } from "./size-chart";
import type { Product } from "@/lib/types";
import { metaTrack } from "./meta-pixel";

// Izbor veličine dugmićima (precrtano kad nema na stanju), tabela mera tog modela i dodavanje u korpu.
export function AddToCart({ p }: { p: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 && p.sizes[0].stock > 0 ? p.sizes[0].label : null);
  const [showChart, setShowChart] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = p.sizes.find((s) => s.label === size);
  const soldOut = p.sizes.every((s) => s.stock <= 0);

  function onAdd() {
    if (!chosen) return setError("Izaberite veličinu.");
    setError(null);
    add({ id: p.id, slug: p.slug, title: p.title, size: chosen.label, price: p.price, image: p.images[0] ?? null, maxQty: chosen.stock });
    metaTrack("AddToCart", { content_ids: [p.id], content_type: "product", content_name: p.title, value: Number(p.price), currency: "RSD", contents: [{ id: p.id, quantity: 1, item_price: Number(p.price) }] });
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <p className="text-[14px] font-semibold">Veličina{chosen ? `: ${chosen.label}` : ""}</p>
          {p.size_chart && (
            <button type="button" onClick={() => setShowChart((v) => !v)} className="inline-flex items-center gap-1.5 text-[13.5px] link">
              <Ruler size={15} /> Tabela mera
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Veličina">
          {p.sizes.map((s) => {
            const out = s.stock <= 0;
            const on = size === s.label;
            return (
              <button
                key={s.label}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={out}
                onClick={() => { setSize(s.label); setError(null); }}
                className={`min-w-[64px] rounded-[8px] border px-3.5 py-2.5 text-[14px] transition-colors ${
                  on ? "border-navy bg-navy text-on-btn" : "border-line bg-card hover:border-ink"
                } ${out ? "cursor-not-allowed text-muted line-through opacity-60 hover:border-line" : ""}`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        {chosen && chosen.stock <= 3 && <p className="mt-2 text-[13px] text-accent">Još samo {chosen.stock} kom. u ovoj veličini</p>}
        {p.fit_note && <p className="mt-3 rounded-[8px] bg-sand/35 px-3.5 py-2.5 text-[13.5px]"><b>Savet za veličinu:</b> {p.fit_note}</p>}
        {showChart && p.size_chart && <div className="mt-4"><SizeChartTable chart={p.size_chart} highlight={size} /><p className="mt-2 text-[12.5px] text-muted">Mere su u centimetrima. Ako je dete između dve veličine, uzmite veću.</p></div>}
      </div>
      {error && <p role="alert" className="text-[14px] text-danger">{error}</p>}
      <button type="button" onClick={onAdd} disabled={soldOut} className="btn btn-accent w-full py-3.5 text-[15px]">
        {soldOut ? "Rasprodato" : "Dodaj u korpu"}
      </button>
    </div>
  );
}
