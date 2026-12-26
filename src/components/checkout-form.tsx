"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { metaTrack } from "./meta-pixel";
import { purchaseEventId, trackingOn, visitorId } from "@/lib/tracking";
import { useCart } from "./cart";
import { placeOrder, type OrderInput } from "@/app/(shop)/narudzba/actions";
import { money, shippingFor } from "@/lib/format";

type Prefill = Partial<Record<"email" | "full_name" | "phone" | "address" | "city" | "postal_code", string>>;

export function CheckoutForm({ prefill, signedIn }: { prefill: Prefill; signedIn: boolean }) {
  const router = useRouter();
  const { lines, subtotal, clear, syncStock } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !lines.length) return;
    started.current = true;
    metaTrack("InitiateCheckout", {
      content_ids: [...new Set(lines.map((l) => l.id))], content_type: "product", currency: "RSD", value: subtotal,
      num_items: lines.reduce((s, l) => s + l.quantity, 0), contents: lines.map((l) => ({ id: l.id, quantity: l.quantity, item_price: l.price })),
    });
  }, [lines, subtotal]);

  if (!lines.length) {
    return (
      <div className="rounded-[12px] bg-surface p-10 text-center">
        <p className="font-serif text-[22px] text-navy">Korpa je prazna.</p>
        <Link href="/proizvodi" className="btn btn-accent mt-6">Pogledajte kolekciju</Link>
      </div>
    );
  }
  const shipping = shippingFor(subtotal);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    setBusy(true);
    setError(null);
    const input: OrderInput = {
      email: get("email"), full_name: get("full_name"), phone: get("phone"), address: get("address"),
      city: get("city"), postal_code: get("postal_code"), note: get("note"), save: f.get("save") === "on",
      lines: lines.map((l) => ({ id: l.id, size: l.size, quantity: l.quantity })),
      visitor_id: visitorId(),
    };
    const res = await placeOrder(input);
    setBusy(false);
    if (res.ok) {
      // Isti event_id kao serverski Purchase (narudzba/actions.ts), da Meta računa jednu kupovinu.
      metaTrack("Purchase", {
        content_ids: [...new Set(lines.map((l) => l.id))], content_type: "product", currency: "RSD", value: res.total,
        num_items: lines.reduce((s, l) => s + l.quantity, 0), contents: lines.map((l) => ({ id: l.id, quantity: l.quantity, item_price: l.price })),
        order_id: String(res.number),
      }, trackingOn ? purchaseEventId(res.number) : `purchase-${res.number}`);
      clear();
      router.push(`/narudzba/hvala?broj=${res.number}`);
      return;
    }
    setError(res.error);
    setFields(res.fields ?? {});
    if (res.stock) Object.entries(res.stock).forEach(([key, n]) => syncStock(key, n));
  }

  const field = (name: keyof Prefill | "note", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`co-${name}`} className="label">{label}</label>
      <input id={`co-${name}`} name={name} defaultValue={name === "note" ? "" : prefill[name] ?? ""} className="input" aria-invalid={Boolean(fields[name])} {...props} />
      {fields[name] && <p className="mt-1 text-[13px] text-danger">{fields[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <h2 className="font-serif text-[22px] font-semibold text-navy">Podaci za dostavu</h2>
        {field("full_name", "Ime i prezime", { required: true, autoComplete: "name" })}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {field("email", "E-mail", { type: "email", required: true, autoComplete: "email" })}
          {field("phone", "Telefon (za kurira)", { type: "tel", required: true, autoComplete: "tel", placeholder: "06x xxx xxxx" })}
        </div>
        {field("address", "Ulica i broj", { required: true, autoComplete: "street-address" })}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_160px]">
          {field("city", "Mesto", { required: true, autoComplete: "address-level2" })}
          {field("postal_code", "Poštanski broj", { required: true, inputMode: "numeric", autoComplete: "postal-code", maxLength: 5 })}
        </div>
        <div>
          <label htmlFor="co-note" className="label">Napomena (nije obavezno)</label>
          <textarea id="co-note" name="note" rows={3} className="input" placeholder="npr. sprat, interfon, vreme dostave" />
        </div>
        {signedIn && (
          <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="save" defaultChecked /> Sačuvaj adresu za sledeći put</label>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[12px] border border-line bg-card p-5">
          <h2 className="font-serif text-[20px] font-semibold text-navy">Vaša porudžbina</h2>
          <ul className="mt-4 space-y-2 text-[14px]">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span className="min-w-0">{l.title} <span className="text-muted">· {l.size} × {l.quantity}</span></span>
                <span className="shrink-0">{money(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[14.5px]">
            <div className="flex justify-between"><dt>Dostava</dt><dd>{shipping ? money(shipping) : "besplatna"}</dd></div>
            <div className="flex justify-between text-[16px] font-semibold"><dt>Ukupno</dt><dd>{money(subtotal + shipping)}</dd></div>
          </dl>
          <div className="mt-4 rounded-[8px] bg-surface p-3.5 text-[13.5px]">
            <b>Plaćanje pouzećem.</b> Iznos plaćate kuriru kad paket stigne.
          </div>
          {error && <p role="alert" className="mt-4 text-[14px] text-danger">{error}</p>}
          <button disabled={busy} className="btn btn-accent mt-5 w-full py-3.5 text-[15px]">{busy ? "Šaljem porudžbinu…" : "Poruči"}</button>
        </div>
      </aside>
    </form>
  );
}
