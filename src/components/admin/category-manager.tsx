"use client";

import { useActionState } from "react";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import type { Category } from "@/lib/types";

function Row({ c }: { c?: Category }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  return (
    <div className="flex flex-wrap items-start gap-2 border-t border-line p-3 first:border-t-0">
      <form action={action} className="flex flex-1 flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={c?.id ?? ""} />
        <input name="name" defaultValue={c?.name} placeholder="Naziv nove vrste, npr. Kape" className="input max-w-[280px] py-2" required />
        <input name="sort" defaultValue={c?.sort ?? 0} inputMode="numeric" className="input w-20 py-2" aria-label="Redosled" title="Redosled u meniju" />
        <button disabled={pending} className="btn btn-dark py-2">{c ? "Sačuvaj" : "Dodaj"}</button>
        {state && <span className={`text-[13px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
      </form>
      {c && (
        <form action={deleteCategory}>
          <input type="hidden" name="id" value={c.id} />
          <button className="py-2 text-[13.5px] text-danger link">Obriši</button>
        </form>
      )}
    </div>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <div className="rounded-[12px] border border-line bg-paper">
      {categories.map((c) => <Row key={c.id} c={c} />)}
      <div className="bg-surface/60"><Row /></div>
    </div>
  );
}
