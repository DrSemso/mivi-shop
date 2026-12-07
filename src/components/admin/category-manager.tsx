"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ListOrdered } from "lucide-react";
import { deleteCategory, saveCategory, saveCategoryOrder } from "@/app/admin/actions";
import type { Category } from "@/lib/types";

type Cat = Category & { count: number };

function DeleteButton({ c }: { c: Cat }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className="text-[13.5px] text-danger link">Obriši</button>;
  return (
    <form action={deleteCategory} className="flex flex-wrap items-center gap-2 text-[13px]">
      <input type="hidden" name="id" value={c.id} />
      <span className="text-muted">
        {c.count ? `${c.count} artikal(a) ostaje u prodavnici, ali bez kategorije.` : "Kategorija je prazna."} Sigurno?
      </span>
      <button className="font-semibold text-danger link">Da, obriši</button>
      <button type="button" onClick={() => setAsk(false)} className="link">Odustani</button>
    </form>
  );
}

function Row({ c, index, total, onMove, busy }: { c: Cat; index: number; total: number; onMove: (from: number, to: number) => void; busy: boolean }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-2 border-t border-line p-3 first:border-t-0 sm:gap-3 sm:p-4">
      <div className="flex shrink-0 flex-col">
        <button type="button" aria-label="Pomeri gore" disabled={busy || index === 0} onClick={() => onMove(index, index - 1)} className="rounded p-1 hover:bg-surface disabled:opacity-25"><ArrowUp size={16} /></button>
        <button type="button" aria-label="Pomeri dole" disabled={busy || index === total - 1} onClick={() => onMove(index, index + 1)} className="rounded p-1 hover:bg-surface disabled:opacity-25"><ArrowDown size={16} /></button>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <form action={action} className="flex min-w-0 flex-[1_1_320px] flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={c.id} />
          <input name="name" defaultValue={c.name} className="input min-w-0 flex-[1_1_160px] py-2 sm:max-w-[260px]" required aria-label="Naziv" />
          <button disabled={pending} className="btn btn-dark py-2">Sačuvaj</button>
          <span className="text-[13px] text-muted">{c.count} art.</span>
          <button type="button" onClick={() => setOpen((v) => !v)} className="text-[13px] link">{open ? "Sakrij opis" : "Opis"}</button>
          {open && (
            <textarea name="description" defaultValue={c.description ?? ""} rows={2} placeholder="Kratak opis koji stoji iznad artikala na stranici kategorije (nije obavezno)" className="input basis-full py-2 text-[14px]" />
          )}
          {!open && <input type="hidden" name="description" value={c.description ?? ""} />}
          {state && <span className={`text-[13px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
        </form>
        <div className="flex flex-wrap items-center gap-4">
          <Link href={`/admin/kategorije/${c.id}`} className="inline-flex items-center gap-1.5 text-[13.5px] font-medium link">
            <ListOrdered size={15} /> Raspored artikala
          </Link>
          <DeleteButton c={c} />
        </div>
      </div>
    </div>
  );
}

function NewRow() {
  const [state, action, pending] = useActionState(saveCategory, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 border-t border-line bg-surface/60 p-3 sm:p-4">
      <input name="name" placeholder="Naziv nove kategorije, npr. Kape" className="input min-w-0 flex-[1_1_180px] py-2 sm:max-w-[280px]" required />
      <button disabled={pending} className="btn btn-accent py-2">+ Dodaj kategoriju</button>
      {state && <span className={`text-[13px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
    </form>
  );
}

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const [list, setList] = useState(categories);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  // Kad server pošalje novu listu (dodata/obrisana vrsta), preuzmi je.
  const [seen, setSeen] = useState(categories);
  if (seen !== categories) {
    setSeen(categories);
    setList(categories);
  }

  const move = (from: number, to: number) => {
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setList(next);
    start(async () => setMsg(await saveCategoryOrder(next.map((c) => c.id))));
  };

  return (
    <div className="space-y-2">
      <div className="rounded-[12px] border border-line bg-paper">
        {list.map((c, i) => <Row key={c.id} c={c} index={i} total={list.length} onMove={move} busy={busy} />)}
        <NewRow />
      </div>
      {msg && <p className={`text-[13px] ${msg.ok ? "text-success" : "text-danger"}`}>{busy ? "Čuvam redosled..." : msg.message}</p>}
    </div>
  );
}
