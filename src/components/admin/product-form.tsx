"use client";

import { useActionState, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";
import { saveProduct } from "@/app/admin/actions";
import { SizeEditor } from "./size-editor";
import { VideoField } from "./video-field";
import type { Category, MenuGroup, Product, SizeChart, SizeOption } from "@/lib/types";

type Props = {
  product?: Product;
  categories: Category[];
  ages: MenuGroup[];
  occasions: MenuGroup[];
  copyFrom: { id: string; title: string; size_chart: SizeChart | null; sizes: SizeOption[] }[];
};

// Jedna stranica za unos modela. Obavezno: naziv, cena i bar jedna veličina sa stanjem.
export function ProductForm({ product: p, categories, ages, occasions, copyFrom }: Props) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [keep, setKeep] = useState<string[]>(p?.images ?? []);
  const [fresh, setFresh] = useState<string[]>([]);

  const section = "space-y-4 rounded-[12px] border border-line bg-paper p-6";
  const h2 = "font-serif text-[20px] font-semibold text-navy";
  const move = (i: number, d: number) => setKeep((k) => {
    const j = i + d;
    if (j < 0 || j >= k.length) return k;
    const n = [...k];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      {keep.map((u) => <input key={u} type="hidden" name="keep_images" value={u} />)}

      <div className="min-w-0 space-y-6">
        <section className={section}>
          <h2 className={h2}>Osnovno</h2>
          <div>
            <label htmlFor="pf-title" className="label">Naziv *</label>
            <input id="pf-title" name="title" required defaultValue={p?.title} className="input" placeholder="npr. Oxford košulja Luka" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-cat" className="label">Kategorija</label>
              <select id="pf-cat" name="category_id" defaultValue={p?.category_id ?? ""} className="input">
                <option value="">— izaberite —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pf-color" className="label">Boja</label>
              <input id="pf-color" name="color" defaultValue={p?.color ?? ""} className="input" placeholder="npr. Teget" />
            </div>
          </div>
          <div>
            <label htmlFor="pf-desc" className="label">Opis</label>
            <textarea id="pf-desc" name="description" rows={5} defaultValue={p?.description ?? ""} className="input" placeholder="Kakav je komad, za koje prilike, šta je posebno. Prazan red pravi novi pasus." />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-mat" className="label">Materijal</label>
              <input id="pf-mat" name="material" defaultValue={p?.material ?? ""} className="input" placeholder="npr. 100% pamuk" />
            </div>
            <div>
              <label htmlFor="pf-care" className="label">Održavanje</label>
              <input id="pf-care" name="care" defaultValue={p?.care ?? ""} className="input" placeholder="npr. Pranje na 30 °C" />
            </div>
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}>Veličine, stanje i tabela mera</h2>
          <SizeEditor sizes={p?.sizes ?? []} chart={p?.size_chart ?? null} copyFrom={copyFrom.filter((c) => c.id !== p?.id)} />
          <div>
            <label htmlFor="pf-fit" className="label">Savet za veličinu (nije obavezno)</label>
            <input id="pf-fit" name="fit_note" defaultValue={p?.fit_note ?? ""} className="input" placeholder="npr. Kroj je uži, uzmite veličinu više" />
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}>Fotografije</h2>
          <p className="text-[13.5px] text-muted">Prva fotografija je glavna, druga se prikazuje kad se pređe mišem preko kartice. Najbolje: dete u odeći, uspravan kadar 4:5.</p>
          <div className="flex flex-wrap gap-3">
            {keep.map((u, i) => (
              <div key={u} className="relative w-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="aspect-[4/5] w-full rounded-[8px] object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-navy px-2 text-[11px] font-semibold text-on-btn">Glavna</span>}
                <div className="mt-1 flex justify-between">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Pomeri levo" className="p-1 disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <button type="button" onClick={() => setKeep((k) => k.filter((x) => x !== u))} aria-label="Ukloni sliku" className="p-1 text-danger"><X size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === keep.length - 1} aria-label="Pomeri desno" className="p-1 disabled:opacity-30"><ChevronRight size={16} /></button>
                </div>
              </div>
            ))}
            {fresh.map((u) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt="" className="aspect-[4/5] w-28 rounded-[8px] object-cover opacity-80" />
            ))}
            <label className="grid aspect-[4/5] w-28 cursor-pointer place-items-center rounded-[8px] border border-dashed border-line bg-surface text-center text-[13px] text-muted hover:border-ink">
              <span className="flex flex-col items-center gap-1 p-2"><ImagePlus size={22} /> Dodaj slike</span>
              <input type="file" name="images" accept="image/*" multiple className="sr-only" onChange={(e) => setFresh(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))} />
            </label>
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}>Video</h2>
          <VideoField initial={p?.video} />
        </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <section className={section}>
          <h2 className={h2}>Cena</h2>
          <div>
            <label htmlFor="pf-price" className="label">Cena (din) *</label>
            <input id="pf-price" name="price" required inputMode="decimal" defaultValue={p?.price ?? ""} className="input" placeholder="npr. 2490" />
          </div>
          <div>
            <label htmlFor="pf-cmp" className="label">Stara cena (za akciju)</label>
            <input id="pf-cmp" name="compare_at_price" inputMode="decimal" defaultValue={p?.compare_at_price ?? ""} className="input" placeholder="prazno = nije na akciji" />
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}>Gde se prikazuje</h2>
          <fieldset>
            <legend className="label">Uzrast</legend>
            <div className="space-y-1.5">
              {ages.map((a) => (
                <label key={a.slug} className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" name="age_groups" value={a.slug} defaultChecked={p?.age_groups.includes(a.slug)} /> {a.label} {a.range && <span className="text-muted">({a.range})</span>}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">Prilika</legend>
            <div className="space-y-1.5">
              {occasions.map((o) => (
                <label key={o.slug} className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" name="occasions" value={o.slug} defaultChecked={p?.occasions.includes(o.slug)} /> {o.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1.5 border-t border-line pt-4">
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Vidljivo u prodavnici</label>
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="is_new" defaultChecked={p?.is_new ?? true} /> Oznaka „Novo”</label>
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="is_featured" defaultChecked={p?.is_featured} /> Najprodavanije (početna strana)</label>
          </div>
        </section>

        {state && !state.ok && <p role="alert" className="rounded-[8px] bg-danger/10 p-3 text-[14px] text-danger">{state.message}</p>}
        <button disabled={pending} className="btn btn-accent w-full py-3.5">{pending ? "Čuvam…" : "Sačuvaj proizvod"}</button>
      </aside>
    </form>
  );
}
