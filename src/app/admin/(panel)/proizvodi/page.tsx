import Link from "next/link";
import { adminProducts } from "@/lib/admin-data";
import { money } from "@/lib/format";
import { totalStock } from "@/lib/types";
import { ProductImage } from "@/components/product-image";

type P = { searchParams: Promise<Record<string, string | undefined>> };

export default async function Page({ searchParams }: P) {
  const sp = await searchParams;
  const list = await adminProducts(sp.q);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h-display text-[32px]">Proizvodi</h1>
        <Link href="/admin/proizvodi/novi" className="btn btn-accent">+ Novi proizvod</Link>
      </div>
      {"sacuvano" in sp && <p className="rounded-[8px] bg-success/15 px-4 py-2.5 text-[14px]">Proizvod je sačuvan.</p>}
      {"obrisano" in sp && <p className="rounded-[8px] bg-success/15 px-4 py-2.5 text-[14px]">Proizvod je uklonjen (ako je već poručivan, samo je sakriven).</p>}
      <form className="flex max-w-[420px] gap-2"><input name="q" defaultValue={sp.q} placeholder="Traži po nazivu" className="input" /><button className="btn btn-dark">Traži</button></form>
      <div className="overflow-x-auto rounded-[12px] border border-line bg-paper">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="bg-surface text-[13px] text-muted">
            <tr><th className="p-3">Proizvod</th><th className="p-3">Kategorija</th><th className="p-3">Cena</th><th className="p-3">Veličine (stanje)</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-line align-top">
                <td className="p-3">
                  <Link href={`/admin/proizvodi/${p.id}`} className="flex items-center gap-3 hover:text-accent">
                    <span className="w-11 shrink-0"><ProductImage src={p.images[0]} alt="" className="rounded-[6px]" /></span>
                    <span className="font-medium">{p.title}</span>
                  </Link>
                </td>
                <td className="p-3 text-muted">{p.category?.name ?? "—"}</td>
                <td className="p-3 whitespace-nowrap">{money(p.price)}</td>
                <td className="p-3 text-[13px]">
                  <span className="font-semibold">{totalStock(p)} kom.</span>
                  <span className="block text-muted">{p.sizes.map((s) => `${s.label}: ${s.stock}`).join(" · ")}</span>
                </td>
                <td className="p-3">{p.active ? <span className="text-success">Vidljiv</span> : <span className="text-muted">Sakriven</span>}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={5} className="p-6 text-center text-muted">Nema proizvoda. Dodajte prvi.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
