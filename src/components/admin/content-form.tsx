"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { saveContent } from "@/app/admin/actions";
import type { SiteContent } from "@/lib/content";

const card = "scroll-mt-24 rounded-[12px] border border-line bg-paper p-5 sm:p-6";
const h2 = "font-serif text-[21px] font-semibold text-navy";
const iconBtn = "grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border border-line hover:border-ink disabled:opacity-30";

function Field({ label, value, onChange, area, hint }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {area ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="input" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className="input" />
      )}
      {hint && <span className="mt-1 block text-[12.5px] text-muted">{hint}</span>}
    </label>
  );
}

function move<T>(list: T[], i: number, d: number) {
  const next = [...list];
  const j = i + d;
  if (j < 0 || j >= next.length) return next;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function ContentForm({ content }: { content: SiteContent }) {
  const [c, setC] = useState<SiteContent>(content);
  const [preview, setPreview] = useState<string | null>(null);
  const [state, action, pending] = useActionState(saveContent, null);
  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => setC((x) => ({ ...x, [k]: v }));
  const hero = (k: keyof SiteContent["hero"], v: string) => set("hero", { ...c.hero, [k]: v });

  return (
    <form action={action} className="space-y-6 pb-24">
      <input type="hidden" name="content" value={JSON.stringify(c)} />

      <section id="traka" className={card}>
        <h2 className={h2}>Traka na vrhu</h2>
        <p className="mt-1 text-[13.5px] text-muted">Kratke poruke iznad menija. Na telefonu se vidi samo prva.</p>
        <div className="mt-4 space-y-3">
          {c.announcements.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input value={a} onChange={(e) => set("announcements", c.announcements.map((x, j) => (j === i ? e.target.value : x)))} className="input" />
              <button type="button" aria-label="Ukloni" onClick={() => set("announcements", c.announcements.filter((_, j) => j !== i))} className={iconBtn}><Trash2 size={16} /></button>
            </div>
          ))}
          {c.announcements.length < 4 && (
            <button type="button" onClick={() => set("announcements", [...c.announcements, ""])} className="inline-flex items-center gap-1.5 text-[14px] link"><Plus size={15} /> Dodaj poruku</button>
          )}
        </div>
      </section>

      <section id="pocetna" className={card}>
        <h2 className={h2}>Početna: glavna slika i naslov</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <Field label="Mali natpis iznad naslova" value={c.hero.eyebrow} onChange={(v) => hero("eyebrow", v)} />
            <Field label="Naslov" value={c.hero.title} onChange={(v) => hero("title", v)} />
            <Field label="Tekst ispod naslova" value={c.hero.text} onChange={(v) => hero("text", v)} area />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Prvo dugme" value={c.hero.primaryLabel} onChange={(v) => hero("primaryLabel", v)} hint="Vodi na sve proizvode." />
              <Field label="Drugo dugme" value={c.hero.secondaryLabel} onChange={(v) => hero("secondaryLabel", v)} hint="Vodi na Novo." />
            </div>
          </div>
          <div>
            <span className="label">Slika</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview ?? c.hero.image} alt="" className="aspect-[4/5] w-full rounded-[10px] border border-line object-cover" />
            <label className="btn mt-3 w-full cursor-pointer border border-line"><ImagePlus size={16} /> Zameni sliku
              <input type="file" name="hero_image" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
            </label>
            <p className="mt-2 text-[12.5px] text-muted">Najbolje široka, svetla fotografija; tekst stoji preko leve strane.</p>
            <div className="mt-3"><Field label="Opis slike (za Google i slepe)" value={c.hero.imageAlt} onChange={(v) => hero("imageAlt", v)} /></div>
          </div>
        </div>
      </section>

      <section id="prednosti" className={card}>
        <h2 className={h2}>Prednosti (traka sa ikonicama na početnoj)</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {c.advantages.map((a, i) => (
            <div key={i} className="space-y-2 rounded-[10px] bg-surface p-4">
              <Field label={`Naslov ${i + 1}`} value={a.title} onChange={(v) => set("advantages", c.advantages.map((x, j) => (j === i ? { ...x, title: v } : x)))} />
              <Field label="Tekst" value={a.text} onChange={(v) => set("advantages", c.advantages.map((x, j) => (j === i ? { ...x, text: v } : x)))} area />
            </div>
          ))}
        </div>
      </section>

      <section id="pitanja" className={card}>
        <h2 className={h2}>Česta pitanja</h2>
        <div className="mt-4 space-y-4">
          {c.faq.map((f, i) => (
            <div key={i} className="rounded-[10px] bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="flex-1 space-y-2">
                  <Field label={`Pitanje ${i + 1}`} value={f.q} onChange={(v) => set("faq", c.faq.map((x, j) => (j === i ? { ...x, q: v } : x)))} />
                  <Field label="Odgovor" value={f.a} onChange={(v) => set("faq", c.faq.map((x, j) => (j === i ? { ...x, a: v } : x)))} area />
                </div>
                <div className="mt-6 flex flex-col gap-1.5">
                  <button type="button" aria-label="Gore" disabled={i === 0} onClick={() => set("faq", move(c.faq, i, -1))} className={iconBtn}><ArrowUp size={16} /></button>
                  <button type="button" aria-label="Dole" disabled={i === c.faq.length - 1} onClick={() => set("faq", move(c.faq, i, 1))} className={iconBtn}><ArrowDown size={16} /></button>
                  <button type="button" aria-label="Ukloni pitanje" onClick={() => set("faq", c.faq.filter((_, j) => j !== i))} className={iconBtn}><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => set("faq", [...c.faq, { q: "", a: "" }])} className="inline-flex items-center gap-1.5 text-[14px] link"><Plus size={15} /> Dodaj pitanje</button>
        </div>
      </section>

      <section id="kontakt" className={card}>
        <h2 className={h2}>Kontakt i podnožje</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="E-mail" value={c.contact.email} onChange={(v) => set("contact", { ...c.contact, email: v })} />
          <Field label="Telefon" value={c.contact.phone} onChange={(v) => set("contact", { ...c.contact, phone: v })} />
          <Field label="WhatsApp (samo cifre, npr. 38166418486)" value={c.contact.whatsapp} onChange={(v) => set("contact", { ...c.contact, whatsapp: v.replace(/\D/g, "") })} />
          <Field label="Instagram (ceo link)" value={c.contact.instagram} onChange={(v) => set("contact", { ...c.contact, instagram: v })} hint="npr. https://instagram.com/mivi.wear" />
        </div>
        <div className="mt-4"><Field label="Tekst ispod logoa u podnožju" value={c.footerText} onChange={(v) => set("footerText", v)} area /></div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur lg:left-[230px]">
        <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-4 py-3 sm:px-8 lg:px-10">
          <button disabled={pending} className="btn btn-dark px-6">{pending ? "Čuvam…" : "Sačuvaj izmene"}</button>
          {state && <p className={`text-[14px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</p>}
        </div>
      </div>
    </form>
  );
}
