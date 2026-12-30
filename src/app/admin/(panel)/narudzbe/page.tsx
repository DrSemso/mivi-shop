import Link from "next/link";
import { adminOrders } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { ORDER_STATUS_LABEL } from "@/lib/types";

type P = { searchParams: Promise<{ status?: string }> };

export default async function Page({ searchParams }: P) {
  const { status } = await searchParams;
  const orders = await adminOrders(status);
  return (
    <div className="space-y-6">
      <h1 className="h-display text-[32px]">Porudžbine</h1>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/narudzbe" className={`chip ${!status ? "chip-on" : ""}`}>Sve</Link>
        {Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => <Link key={k} href={`/admin/narudzbe?status=${k}`} className={`chip ${status === k ? "chip-on" : ""}`}>{v}</Link>)}
      </div>
      <div className="overflow-x-auto rounded-[12px] border border-line bg-paper">
        <table className="w-full min-w-[680px] text-left text-[14px]">
          <thead className="bg-surface text-[13px] text-muted"><tr><th className="p-3">Broj</th><th className="p-3">Kupac</th><th className="p-3">Mesto</th><th className="p-3">Datum</th><th className="p-3">Ukupno</th><th className="p-3">Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line">
                <td className="p-3"><Link href={`/admin/narudzbe/${o.id}`} className="font-semibold hover:text-accent">#{o.number}</Link></td>
                <td className="p-3"><Link href={`/admin/narudzbe/${o.id}`} className="hover:text-accent">{o.full_name}</Link><span className="block text-[12.5px] text-muted">{o.phone}</span></td>
                <td className="p-3">{o.city}</td>
                <td className="p-3 whitespace-nowrap">{date(o.created_at)}</td>
                <td className="p-3 whitespace-nowrap">{money(Number(o.total))}</td>
                <td className="p-3">{ORDER_STATUS_LABEL[o.status]}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="p-6 text-center text-muted">Nema porudžbina.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
