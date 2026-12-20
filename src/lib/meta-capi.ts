import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";

// Meta Conversions API: isti događaji kao Pixel u pregledaču, sa istim event_id, pa ih Meta spaja (deduplikacija).
// Token je samo u Vercel env (META_CAPI_TOKEN), nikad u kodu.

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const TOKEN = process.env.META_CAPI_TOKEN;
const TEST_CODE = process.env.META_TEST_EVENT_CODE; // samo dok se proverava u Events Manager → Test events
const API = "https://graph.facebook.com/v22.0";

export const META_EVENTS = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"] as const;
export type MetaEventName = (typeof META_EVENTS)[number];

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

/** Telefon u međunarodnom obliku bez znakova (381…), kako Meta traži pre heširanja. */
function phoneDigits(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "381" + d.slice(1);
  return d;
}

export type MetaServerEvent = {
  name: MetaEventName;
  id: string;
  url?: string;
  data?: Record<string, unknown>;
  user?: { email?: string; phone?: string; city?: string; zip?: string; firstName?: string; lastName?: string; externalId?: string };
};

export async function sendMetaEvent(e: MetaServerEvent) {
  if (!PIXEL_ID || !TOKEN) return;
  try {
    const h = await headers();
    const c = await cookies();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || undefined;
    const u = e.user ?? {};
    const norm = (v?: string) => (v ? v.trim().toLowerCase() : "");
    const user_data: Record<string, unknown> = {
      client_ip_address: ip,
      client_user_agent: h.get("user-agent") ?? undefined,
      fbp: c.get("_fbp")?.value,
      fbc: c.get("_fbc")?.value,
      country: [sha("rs")],
    };
    if (u.email) user_data.em = [sha(norm(u.email))];
    if (u.phone) user_data.ph = [sha(phoneDigits(u.phone))];
    if (u.city) user_data.ct = [sha(norm(u.city).replace(/[^a-zčćžšđ]/g, ""))];
    if (u.zip) user_data.zp = [sha(u.zip.trim())];
    if (u.firstName) user_data.fn = [sha(norm(u.firstName))];
    if (u.lastName) user_data.ln = [sha(norm(u.lastName))];
    if (u.externalId) user_data.external_id = [sha(u.externalId)];

    const body: Record<string, unknown> = {
      data: [{
        event_name: e.name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: e.id,
        action_source: "website",
        event_source_url: e.url ?? h.get("referer") ?? undefined,
        user_data,
        custom_data: e.data,
      }],
    };
    if (TEST_CODE) body.test_event_code = TEST_CODE;
    const res = await fetch(`${API}/${PIXEL_ID}/events?access_token=${encodeURIComponent(TOKEN)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) console.error("meta capi", e.name, res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.error("meta capi", e.name, err);
  }
}
