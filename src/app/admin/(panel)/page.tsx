import Link from "next/link";
import { adminOrders, adminProducts } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { ORDER_STATUS_LABEL, totalStock } from "@/lib/types";

export default async function Page() {
  const [orders, products] = await Promise.all([adminOrders(), adminProducts()]);
  const fresh = orders.filter((o) => o.status === "nova");
  const month = orders.filter((o) => o.status !== "otkazana" && new Date(o.created_at) > new Date(Date.now() - 30 * 86400e3));
  const low = products.filter((p) => p.active && p.sizes.some((s) => s.stock > 0 && s.stock <= 2));
  const out = products.filter((p) => p.active && totalStock(p) === 0);
  const tiles = [
    ["Nove porudžbine", String(fresh.length), "/admin/narudzbe?status=nova"],
    ["Prodaja, 30 dana", money(month.reduce((s, o) => s + Number(o.total), 0)), "/admin/narudzbe"],
    ["Aktivni proizvodi", String(products.filter((p) => p.active).length), "/admin/proizvodi"],
    ["Rasprodati modeli", String(out.length), "/admin/proizvodi"],
  ];
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h-display text-[32px]">Pregled</h1>
        <Link href="/admin/proizvodi/novi" className="btn btn-accent">+ Novi proizvod</Link>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([k, v, href]) => (
          <Link key={k} href={href} className="rounded-[12px] border border-line bg-paper p-5 hover:border-ink">
            <p className="text-[13px] text-muted">{k}</p>
            <p className="mt-1 font-serif text-[28px] font-semibold text-navy">{v}</p>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-[12px] border border-line bg-paper p-5">
          <h2 className="font-serif text-[20px] font-semibold text-navy">Poslednje porudžbine</h2>
          <ul className="mt-3 divide-y divide-line text-[14px]">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id}><Link href={`/admin/narudzbe/${o.id}`} className="flex justify-between gap-3 py-2.5 hover:text-accent"><span>#{o.number} · {o.full_name} <span className="text-muted">· {date(o.created_at)}</span></span><span className="shrink-0">{money(Number(o.total))} · {ORDER_STATUS_LABEL[o.status]}</span></Link></li>
            ))}
            {!orders.length && <li className="py-2.5 text-muted">Još nema porudžbina.</li>}
          </ul>
        </section>
        <section className="rounded-[12px] border border-line bg-paper p-5">
          <h2 className="font-serif text-[20px] font-semibold text-navy">Pri kraju zaliha</h2>
          <ul className="mt-3 divide-y divide-line text-[14px]">
            {low.slice(0, 8).map((p) => (
              <li key={p.id}><Link href={`/admin/proizvodi/${p.id}`} className="flex justify-between gap-3 py-2.5 hover:text-accent"><span>{p.title}</span><span className="shrink-0 text-muted">{p.sizes.filter((s) => s.stock > 0 && s.stock <= 2).map((s) => `${s.label}: ${s.stock}`).join(", ")}</span></Link></li>
            ))}
            {!low.length && <li className="py-2.5 text-muted">Sve veličine imaju dovoljno komada.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
