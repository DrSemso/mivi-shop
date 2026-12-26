"use server";

import { after } from "next/server";
import { isDemo } from "@/lib/env";
import { getSession } from "@/lib/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { shippingFor } from "@/lib/format";
import { sendOrderEmails } from "@/lib/email";
import { normalize } from "@/lib/data";
import type { Order, Product } from "@/lib/types";
import { sendMetaEvent } from "@/lib/meta-capi";
import { trackingOn } from "@/lib/tracking";
import { reportOrder } from "@/lib/tracking-server";

export type OrderInput = {
  email: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  note: string;
  save: boolean;
  lines: { id: string; size: string; quantity: number }[];
  /** Oznaka posetioca za merenje; null bez saglasnosti. */
  visitor_id?: string | null;
};

type Field = Exclude<keyof OrderInput, "lines" | "save" | "visitor_id">;
export type OrderResult =
  | { ok: true; number: number; total: number }
  | { ok: false; error: string; fields?: Partial<Record<Field, string>>; stock?: Record<string, number> };

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  const s = (k: Field, max = 200) => String(input[k] ?? "").trim().slice(0, max);
  const v = {
    email: s("email").toLowerCase(), full_name: s("full_name"), phone: s("phone"), address: s("address"),
    city: s("city"), postal_code: s("postal_code"), note: s("note", 1000),
  };
  const fields: Partial<Record<Field, string>> = {};
  if (!/^\S+@\S+\.\S+$/.test(v.email)) fields.email = "Upišite ispravnu e-mail adresu.";
  if (v.full_name.length < 3) fields.full_name = "Upišite ime i prezime.";
  if (v.phone.replace(/\D/g, "").length < 6) fields.phone = "Upišite broj telefona za kurira.";
  if (v.address.length < 3) fields.address = "Upišite ulicu i broj.";
  if (v.city.length < 2) fields.city = "Upišite mesto.";
  if (!/^\d{5}$/.test(v.postal_code)) fields.postal_code = "Poštanski broj ima 5 cifara.";
  if (Object.keys(fields).length) return { ok: false, error: "Proverite označena polja.", fields };

  const lines = (input.lines ?? [])
    .map((l) => ({ id: String(l.id), size: String(l.size), quantity: Math.floor(Number(l.quantity)) }))
    .filter((l) => l.quantity > 0 && l.quantity <= 20);
  if (!lines.length) return { ok: false, error: "Korpa je prazna." };
  if (isDemo) return { ok: false, error: "Demo režim: porudžbine rade kad se poveže baza (Supabase)." };

  const db = createSupabaseAdmin();
  const { data, error: pErr } = await db.from("products").select("*").in("id", [...new Set(lines.map((l) => l.id))]);
  if (pErr) return { ok: false, error: "Porudžbina nije poslata, pokušajte ponovo." };
  const products = (data as Product[]).map(normalize);

  // Provera stanja po veličini. Ključ u odgovoru je "id|veličina", kao u korpi.
  const stock: Record<string, number> = {};
  const items = lines.map((l) => {
    const p = products.find((x) => x.id === l.id);
    const avail = p && p.active ? p.sizes.find((x) => x.label === l.size)?.stock ?? 0 : 0;
    if (avail < l.quantity) stock[`${l.id}|${l.size}`] = avail;
    return { product_id: l.id, title: p?.title ?? "", size: l.size, price: Number(p?.price ?? 0), quantity: l.quantity };
  });
  if (Object.keys(stock).length) return { ok: false, error: "Neke veličine nisu dostupne u traženoj količini. Korpa je usklađena sa stanjem.", stock };

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const session = await getSession();

  const { data: order, error: oErr } = await db
    .from("orders")
    .insert({ ...v, note: v.note || null, user_id: session?.user.id ?? null, subtotal, shipping, total })
    .select("*")
    .single();
  if (oErr || !order) return { ok: false, error: "Porudžbina nije poslata, pokušajte ponovo." };

  const { error: iErr } = await db.from("order_items").insert(items.map((i) => ({ ...i, order_id: order.id })));
  if (iErr) {
    await db.from("orders").delete().eq("id", order.id);
    return { ok: false, error: "Porudžbina nije poslata, pokušajte ponovo." };
  }
  for (const i of items) await db.rpc("adjust_size_stock", { p_id: i.product_id, p_size: i.size, delta: -i.quantity });

  if (session && input.save) {
    await db.from("profiles").update({ full_name: v.full_name, phone: v.phone, address: v.address, city: v.city, postal_code: v.postal_code }).eq("id", session.user.id);
  }
  try {
    await sendOrderEmails(order as Order, items);
  } catch (e) {
    console.error("order email", e);
  }
  if (trackingOn) {
    const visitorId = typeof input.visitor_id === "string" ? input.visitor_id.slice(0, 40) : null;
    after(() => reportOrder({ number: order.number, total, visitorId, customer: v, items }));
    return { ok: true, number: order.number, total };
  }
  const [firstName, ...rest] = v.full_name.split(/\s+/);
  const purchase = {
    name: "Purchase" as const,
    id: `purchase-${order.number}`,
    data: {
      currency: "RSD", value: total, order_id: String(order.number), content_type: "product",
      content_ids: [...new Set(items.map((i) => i.product_id))], num_items: items.reduce((n, i) => n + i.quantity, 0),
      contents: items.map((i) => ({ id: i.product_id, quantity: i.quantity, item_price: i.price })),
    },
    user: { email: v.email, phone: v.phone, city: v.city, zip: v.postal_code, firstName, lastName: rest.join(" "), externalId: v.email },
  };
  await sendMetaEvent(purchase); // čeka se (do 4 s) jer posle odgovora Vercel može da ugasi funkciju
  return { ok: true, number: order.number, total };
}
