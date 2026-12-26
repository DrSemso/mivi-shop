import "server-only";
import { TRACKING_URL } from "./tracking";

const SECRET = process.env.PRACENJE_TAJNI_KLJUC || "";

type Report = {
  number: number;
  total: number;
  visitorId: string | null;
  customer: { full_name: string; email: string; phone: string; city: string; postal_code: string };
  items: { product_id: string; title: string; price: number; quantity: number }[];
};

/**
 * Javlja sačuvanu porudžbinu alatu za merenje. Bez saglasnosti (visitorId je null) podaci kupca se ne šalju,
 * samo broj, iznos i stavke. Greška se beleži, a kupovina prolazi.
 */
export async function reportOrder(o: Report) {
  if (!SECRET) return console.error("pracenje: PRACENJE_TAJNI_KLJUC nije podešen");
  const [first, ...rest] = o.customer.full_name.split(/\s+/);
  try {
    const res = await fetch(`${TRACKING_URL}/api/v1/orders`, {
      method: "POST",
      headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        order_id: String(o.number),
        value: o.total,
        currency: "RSD",
        items: o.items.map((i) => ({ id: i.product_id, name: i.title, quantity: i.quantity, price: i.price })),
        ...(o.visitorId && {
          visitor_id: o.visitorId,
          customer: {
            email: o.customer.email, phone: o.customer.phone, first_name: first, last_name: rest.join(" "),
            city: o.customer.city, postal_code: o.customer.postal_code, country: "RS",
          },
        }),
      }),
    });
    if (!res.ok) console.error("pracenje", res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.error("pracenje", err);
  }
}
