"use client";

import { useActionState, useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { deleteGroup, saveGroup, saveGroupOrder } from "@/app/admin/actions";
import type { MenuGroup } from "@/lib/types";

type G = MenuGroup & { count: number };
type Kind = MenuGroup["kind"];

function DeleteButton({ g }: { g: G }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" onClick={() => setAsk(true)} className="text-[13.5px] text-danger link">Obriši</button>;
  return (
    <form action={deleteGroup} className="flex flex-wrap items-center gap-2 text-[13px]">
      <input type="hidden" name="id" value={g.id} />
      <span className="text-muted">{g.count ? `Oznaka se skida sa ${g.count} artikal(a), artikli ostaju.` : "Nijedan artikal nema ovu oznaku."} Sigurno?</span>
      <button className="font-semibold text-danger link">Da, obriši</button>
      <button type="button" onClick={() => setAsk(false)} className="link">Odustani</button>
    </form>
  );
}

function Fields({ kind, g }: { kind: Kind; g?: G }) {
  return (
    <>
      <input name="label" defaultValue={g?.label} placeholder={kind === "uzrast" ? "Naziv, npr. 9–12 godina" : "Naziv, npr. Plaža"} className="input min-w-0 flex-[1_1_180px] py-2 sm:max-w-[240px]" required aria-label="Naziv" />
      {kind === "uzrast" && (
        <>
          <input name="range" defaultValue={g?.range ?? ""} placeholder="Raspon, npr. 9–12 godina" className="input min-w-0 flex-[1_1_150px] py-2 sm:max-w-[180px]" aria-label="Raspon godina" />
          <input name="text" defaultValue={g?.text ?? ""} placeholder="Kratak opis za početnu (nije obavezno)" className="input min-w-0 basis-full py-2 text-[14px]" aria-label="Opis" />
        </>
      )}
    </>
  );
}

function Row({ g, index, total, onMove, busy }: { g: G; index: number; total: number; onMove: (a: number, b: number) => void; busy: boolean }) {
  const [state, action, pending] = useActionState(saveGroup, null);
  return (
    <div className="flex gap-2 border-t border-line p-3 first:border-t-0 sm:gap-3 sm:p-4">
      <div className="flex shrink-0 flex-col">
        <button type="button" aria-label="Pomeri gore" disabled={busy || index === 0} onClick={() => onMove(index, index - 1)} className="rounded p-1 hover:bg-surface disabled:opacity-25"><ArrowUp size={16} /></button>
        <button type="button" aria-label="Pomeri dole" disabled={busy || index === total - 1} onClick={() => onMove(index, index + 1)} className="rounded p-1 hover:bg-surface disabled:opacity-25"><ArrowDown size={16} /></button>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <form action={action} className="flex min-w-0 flex-[1_1_320px] flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={g.id} />
          <input type="hidden" name="kind" value={g.kind} />
          <Fields kind={g.kind} g={g} />
          <button disabled={pending} className="btn btn-dark py-2">Sačuvaj</button>
          <span className="text-[13px] text-muted">{g.count} art.</span>
          {state && <span className={`text-[13px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
        </form>
        <DeleteButton g={g} />
      </div>
    </div>
  );
}

function NewRow({ kind }: { kind: Kind }) {
  const [state, action, pending] = useActionState(saveGroup, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 border-t border-line bg-surface/60 p-3 sm:p-4">
      <input type="hidden" name="kind" value={kind} />
      <Fields kind={kind} />
      <button disabled={pending} className="btn btn-accent py-2">+ Dodaj {kind === "uzrast" ? "uzrast" : "priliku"}</button>
      {state && <span className={`text-[13px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
    </form>
  );
}

export function GroupManager({ kind, groups }: { kind: Kind; groups: G[] }) {
  const [list, setList] = useState(groups);
  const [seen, setSeen] = useState(groups);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  if (seen !== groups) {
    setSeen(groups);
    setList(groups);
  }
  const move = (from: number, to: number) => {
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setList(next);
    start(async () => setMsg(await saveGroupOrder(next.map((g) => g.id))));
  };
  return (
    <div className="space-y-2">
      <div className="rounded-[12px] border border-line bg-paper">
        {list.map((g, i) => <Row key={g.id} g={g} index={i} total={list.length} onMove={move} busy={busy} />)}
        <NewRow kind={kind} />
      </div>
      {msg && <p className={`text-[13px] ${msg.ok ? "text-success" : "text-danger"}`}>{busy ? "Čuvam redosled..." : msg.message}</p>}
    </div>
  );
}
