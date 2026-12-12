import { getContent } from "./content";
import "server-only";
import { shop } from "@/shop.config";
import { date, money } from "./format";
import { SITE_URL } from "./env";
import type { Order, OrderItem } from "./types";

type Mail = { to: string; subject: string; html: string; replyTo?: string };

/** Šalje preko Resend-a. Bez RESEND_API_KEY samo beleži u log, pa lokalni rad radi. */
export async function sendMail({ to, subject, html, replyTo }: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email preskočen, nema RESEND_API_KEY] to=${to} subject=${subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || `${shop.name} <onboarding@resend.dev>`,
      to: to.split(",").map((a) => a.trim()).filter(Boolean),
      subject,
      html,
      reply_to: replyTo ?? ((await getContent()).contact.email || process.env.OWNER_EMAIL?.split(",")[0]?.trim() || undefined),
    }),
  });
  if (!res.ok) console.error("email failed", res.status, await res.text().catch(() => ""));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string, contact: { email: string; phone: string } = shop.contact) {
  return `<!doctype html><html><body style="margin:0;background:#f6f1e9;font-family:Helvetica,Arial,sans-serif;color:#1c2633">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1e9;padding:24px 12px"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fffdf9;border:1px solid #ddd2c0;border-radius:12px">
<tr><td style="padding:22px 28px;border-bottom:1px solid #ddd2c0"><img src="${SITE_URL}/brand/mivi-logo.png" alt="Mivi" height="56" style="display:block"></td></tr>
<tr><td style="padding:28px">
<h1 style="font-family:Georgia,serif;font-size:24px;margin:0 0 16px;color:#1f3a5f">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #ddd2c0;color:#6b6f72;font-size:12px">${esc(shop.name)}${contact.email ? ` · ${esc(contact.email)}` : ""}${contact.phone ? ` · ${esc(contact.phone)}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

function itemsTable(order: Order, items: Pick<OrderItem, "title" | "size" | "price" | "quantity">[]) {
  const rows = items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.title)}, vel. ${esc(i.size)} × ${i.quantity}</td>
<td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${money(i.price * i.quantity)}</td></tr>`)
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
<tr><td style="padding:8px 0;color:#6b6f72">Dostava</td><td style="padding:8px 0;text-align:right;color:#6b6f72">${order.shipping ? money(order.shipping) : "besplatna"}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">Ukupno za plaćanje pouzećem</td><td style="padding:8px 0;text-align:right;font-weight:bold">${money(order.total)}</td></tr></table>`;
}

function address(order: Order) {
  return `<p style="font-size:14px;line-height:1.6;margin:20px 0 0"><b>Adresa za dostavu</b><br>${esc(order.full_name)}<br>${esc(order.address)}<br>${esc(order.postal_code)} ${esc(order.city)}<br>Tel: ${esc(order.phone)}${order.note ? `<br><br><b>Napomena:</b> ${esc(order.note)}` : ""}</p>`;
}

export async function sendOrderEmails(order: Order, items: Pick<OrderItem, "title" | "size" | "price" | "quantity">[]) {
  const { contact } = await getContent();
  const customer = layout(
    `Hvala, porudžbina #${order.number} je primljena`,
    `<p style="font-size:15px;line-height:1.6">Poštovani/a ${esc(order.full_name.split(" ")[0])}, primili smo vašu porudžbinu od ${date(order.created_at)}. Javićemo vam se kad paket pošaljemo. Iznos plaćate kuriru pri preuzimanju.</p>
${itemsTable(order, items)}${address(order)}
<p style="font-size:14px;margin-top:24px">Ako veličina ne odgovara, menjamo je u roku od ${shop.shipping.exchangeDays} dana. Status porudžbine pratite na <a href="${SITE_URL}/nalog" style="color:#c8643b">Moj nalog</a>, prijavom sa ovom e-mail adresom.</p>`,
    contact,
  );
  const owner = layout(
    `Nova porudžbina #${order.number}`,
    `<p style="font-size:15px">${esc(order.full_name)} · ${esc(order.email)} · ${esc(order.phone)}</p>${itemsTable(order, items)}${address(order)}
<p style="margin-top:24px"><a href="${SITE_URL}/admin/narudzbe/${order.id}" style="background:#1f3a5f;color:#fff;padding:10px 16px;text-decoration:none;font-size:14px;border-radius:8px">Otvori u admin panelu</a></p>`,
    contact,
  );
  await Promise.all([
    sendMail({ to: order.email, subject: `Potvrda porudžbine #${order.number}`, html: customer }),
    process.env.OWNER_EMAIL
      ? sendMail({ to: process.env.OWNER_EMAIL, subject: `Nova porudžbina #${order.number}, ${money(order.total)}`, html: owner, replyTo: order.email })
      : Promise.resolve(),
  ]);
}

export async function sendStatusEmail(order: Order) {
  const { contact } = await getContent();
  const text: Partial<Record<Order["status"], string>> = {
    potvrdjena: "Vaša porudžbina je potvrđena i pripremamo je za slanje.",
    poslata: `Vaša porudžbina je predata kurirskoj službi.${order.tracking_number ? ` Broj pošiljke: <b>${esc(order.tracking_number)}</b>.` : ""} Iznos od ${money(order.total)} plaćate kuriru.`,
    isporucena: `Hvala što ste kupovali kod nas! Nadamo se da su stvari stigle u redu i da dobro stoje. Ako imate minut, ocenite kupljene artikle: vaša ocena pomaže drugim roditeljima da izaberu.</p><p style="margin-top:22px"><a href="${SITE_URL}/recenzija/${order.id}" style="background:#c8643b;color:#fff;padding:11px 18px;text-decoration:none;font-size:15px;border-radius:8px">Ocenite artikle</a>`,
    otkazana: `Vaša porudžbina je otkazana. Ako je ovo greška, javite nam se na ${esc(contact.phone || contact.email)}.`,
  };
  const body = text[order.status];
  if (!body) return;
  const word = order.status === "poslata" ? "poslata" : order.status === "otkazana" ? "otkazana" : "potvrđena";
  const subject = order.status === "isporucena" ? `Kako vam se dopada porudžbina #${order.number}?` : `Porudžbina #${order.number}: ${word}`;
  await sendMail({ to: order.email, subject, html: layout(`Porudžbina #${order.number}`, `<p style="font-size:15px;line-height:1.6">${body}</p>`, contact) });
}

/** Adminu: nova ocena čeka odobrenje. */
export async function sendReviewNotice(r: { product: string; rating: number; name: string; body: string | null; orderNumber: number }) {
  if (!process.env.OWNER_EMAIL) return;
  const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
  await sendMail({
    to: process.env.OWNER_EMAIL,
    subject: `Nova ocena ${stars}: ${r.product}`,
    html: layout(
      "Nova ocena čeka odobrenje",
      `<p style="font-size:15px;line-height:1.6"><b>${esc(r.product)}</b><br><span style="color:#c8643b;font-size:18px">${stars}</span><br>${esc(r.name)} · porudžbina #${r.orderNumber}</p>${r.body ? `<p style="font-size:15px;line-height:1.6;background:#f6f1e9;padding:12px 14px;border-radius:8px">${esc(r.body)}</p>` : ""}
<p style="margin-top:22px"><a href="${SITE_URL}/admin/recenzije" style="background:#1f3a5f;color:#fff;padding:10px 16px;text-decoration:none;font-size:14px;border-radius:8px">Objavi ili sakrij u adminu</a></p>`,
    ),
  });
}
