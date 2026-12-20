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
