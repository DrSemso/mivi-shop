import { after, NextResponse } from "next/server";
import { META_EVENTS, sendMetaEvent, type MetaEventName } from "@/lib/meta-capi";

// Pregledač javlja događaj (PageView, ViewContent, AddToCart, InitiateCheckout), server ga šalje i preko Conversions API.
// Purchase se ne prima ovde: šalje ga server sam kad porudžbina stvarno nastane.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { name?: string; id?: string; url?: string; data?: Record<string, unknown> } | null;
  const name = b?.name as MetaEventName | undefined;
  if (!b || !name || !META_EVENTS.includes(name) || name === "Purchase" || typeof b.id !== "string" || b.id.length > 80) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const data = b.data && typeof b.data === "object" ? b.data : undefined;
  const url = typeof b.url === "string" ? b.url.slice(0, 500) : undefined;
  after(() => sendMetaEvent({ name, id: b.id!, url, data }));
  return NextResponse.json({ ok: true });
}

// Privremena provera (28. dec): da li CAPI token ima pristup Pixelu. Ne vraća token ni podatke kupaca.
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("check") !== "1") return NextResponse.json({ ok: false }, { status: 404 });
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!id || !token) return NextResponse.json({ ok: false, reason: "nema podesavanja" });
  const res = await fetch(`https://graph.facebook.com/v22.0/${id}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    // Događaj star 30 dana Meta odbija tek POSLE provere prava, pa ništa ne ulazi u statistiku.
    body: JSON.stringify({ data: [{ event_name: "PageView", event_time: Math.floor(Date.now() / 1000) - 30 * 86400, action_source: "website", event_source_url: "https://mivi.rs/", user_data: { client_user_agent: "check" } }] }),
  }).catch(() => null);
  const info = await fetch(`https://graph.facebook.com/v22.0/${id}?fields=id,name&access_token=${encodeURIComponent(token)}`).catch(() => null);
  const j = info ? await info.json().catch(() => ({})) : {};
  return NextResponse.json({
    pixel: id,
    tokenTest: res ? { status: res.status, body: (await res.text()).slice(0, 300) } : "fetch failed",
    pixelInfo: { status: info?.status, name: j?.name, error: j?.error ? { code: j.error.code, message: j.error.message } : undefined },
  }, { headers: { "cache-control": "no-store" } });
}
