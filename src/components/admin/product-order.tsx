"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ChevronsUp, GripVertical } from "lucide-react";
import { saveProductOrder } from "@/app/admin/actions";
import { ProductImage } from "../product-image";

type Item = { id: string; title: string; image: string | null; active: boolean };

/** Raspored artikala u vrsti: prevlačenje mišem, a na telefonu strelice. */
export function ProductOrder({ categoryId, products }: { categoryId: string; products: Item[] }) {
  const [list, setList] = useState(products);
  const [saved, setSaved] = useState(products);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = list.some((p, i) => p.id !== saved[i]?.id);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setList(next);
    setMsg(null);
  };

  const save = () =>
    start(async () => {
      const res = await saveProductOrder(categoryId, list.map((p) => p.id));
      setMsg(res);
      if (res?.ok) setSaved(list);
    });

  const btn = "rounded p-1.5 hover:bg-surface disabled:opacity-25";
  return (
    <div className="space-y-4">
      <ol className="rounded-[12px] border border-line bg-paper">
        {list.map((p, i) => (
          <li
            key={p.id}
            draggable
            onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = "move"; }}
            onDragOver={(e) => { e.preventDefault(); setOver(i); }}
            onDragLeave={() => setOver((o) => (o === i ? null : o))}
            onDrop={(e) => { e.preventDefault(); if (drag !== null) move(drag, i); setDrag(null); setOver(null); }}
            onDragEnd={() => { setDrag(null); setOver(null); }}
            className={`flex items-center gap-3 border-t border-line p-2.5 first:border-t-0 sm:p-3 ${drag === i ? "opacity-40" : ""} ${over === i && drag !== i ? "bg-accent/10" : ""}`}
          >
            <GripVertical size={18} className="hidden shrink-0 cursor-grab text-muted sm:block" aria-hidden />
            <span className="w-6 shrink-0 text-right text-[13px] tabular-nums text-muted">{i + 1}.</span>
            <span className="w-10 shrink-0"><ProductImage src={p.image} alt="" className="rounded-[6px]" /></span>
            <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">
              {p.title}
              {!p.active && <span className="ml-2 text-[12px] font-normal text-muted">(sakriven)</span>}
            </span>
            <span className="flex shrink-0 items-center">
              <button type="button" aria-label="Na početak" title="Na početak" disabled={i === 0} onClick={() => move(i, 0)} className={btn}><ChevronsUp size={16} /></button>
              <button type="button" aria-label="Gore" disabled={i === 0} onClick={() => move(i, i - 1)} className={btn}><ArrowUp size={16} /></button>
              <button type="button" aria-label="Dole" disabled={i === list.length - 1} onClick={() => move(i, i + 1)} className={btn}><ArrowDown size={16} /></button>
            </span>
          </li>
        ))}
      </ol>
      <div className="sticky bottom-4 flex flex-wrap items-center gap-3">
        <button onClick={save} disabled={!dirty || pending} className="btn btn-accent shadow-lg">{pending ? "Čuvam..." : "Sačuvaj raspored"}</button>
        {dirty && !pending && <button type="button" onClick={() => { setList(saved); setMsg(null); }} className="text-[14px] link">Vrati kako je bilo</button>}
        {msg && <span className={`text-[13.5px] ${msg.ok ? "text-success" : "text-danger"}`}>{msg.message}</span>}
      </div>
    </div>
  );
}
