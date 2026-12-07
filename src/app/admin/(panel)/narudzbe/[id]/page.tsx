import Link from "next/link";
import { notFound } from "next/navigation";
import { adminOrder } from "@/lib/admin-data";
import { date, money } from "@/lib/format";
import { OrderStatusForm } from "@/components/admin/order-status-form";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const o = await adminOrder((await params).id);
  if (!o) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/narudzbe" className="text-[13.5px] link">← Porudžbine</Link>
      <h1 className="h-display text-[32px]">Porudžbina #{o.number}</h1>
      <p className="text-muted">{date(o.created_at)}</p>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-[12px] border border-line bg-paper p-5">
            <h2 className="font-serif text-[20px] font-semibold text-navy">Stavke</h2>
            <ul className="mt-3 divide-y divide-line text-[14.5px]">
              {o.order_items?.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2.5"><span>{i.title} <span className="text-muted">· vel. {i.size} × {i.quantity}</span></span><span>{money(Number(i.price) * i.quantity)}</span></li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-[14.5px]">
              <div className="flex justify-between"><dt>Dostava</dt><dd>{Number(o.shipping) ? money(Number(o.shipping)) : "besplatna"}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Ukupno pouzećem</dt><dd>{money(Number(o.total))}</dd></div>
            </dl>
          </section>
          <section className="rounded-[12px] border border-line bg-paper p-5 text-[14.5px]">
            <h2 className="font-serif text-[20px] font-semibold text-navy">Kupac i adresa</h2>
            <p className="mt-3">{o.full_name}<br />{o.address}<br />{o.postal_code} {o.city}</p>
            <p className="mt-3"><a href={`tel:${o.phone}`} className="link">{o.phone}</a> · <a href={`mailto:${o.email}`} className="link">{o.email}</a></p>
            {o.note && <p className="mt-3 rounded-[8px] bg-sand/35 p-3"><b>Napomena:</b> {o.note}</p>}
          </section>
        </div>
        <section className="h-fit rounded-[12px] border border-line bg-paper p-5"><OrderStatusForm order={o} /></section>
      </div>
    </div>
  );
}
