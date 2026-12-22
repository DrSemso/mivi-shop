"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Meta Pixel u pregledaču + isti događaj serveru (/api/meta → Conversions API), sa zajedničkim event_id.
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
// Google Analytics 4 (gtag.js direktno, bez GTM). Isti tok događaja kao za Metu.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }

function ensureGtag() {
  if (!GA_ID || typeof window === "undefined") return;
  if (window.gtag) return window.gtag;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  const t = document.createElement("script");
  t.async = true;
  t.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(t);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false }); // page_view šaljemo sami na promenu strane
  return window.gtag;
}

const GA_NAMES = { PageView: "page_view", ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase" } as const;

/** Meta podaci → GA4 e-commerce (items, value, currency; kod kupovine transaction_id = broj porudžbine, pa se ne broji dvaput). */
function gaTrack(name: keyof typeof GA_NAMES, data?: Record<string, unknown>) {
  const g = ensureGtag();
  if (!g) return;
  if (name === "PageView") return g("event", "page_view", { page_location: location.href, page_title: document.title });
  const d = data ?? {};
  const contents = (d.contents as { id: string; quantity: number; item_price: number }[] | undefined) ??
    ((d.content_ids as string[] | undefined) ?? []).map((id) => ({ id, quantity: 1, item_price: Number(d.value) || 0 }));
  const params: Record<string, unknown> = {
    currency: "RSD",
    value: Number(d.value) || 0,
    items: contents.map((c) => ({ item_id: c.id, item_name: (d.content_name as string) ?? undefined, price: c.item_price, quantity: c.quantity, item_brand: "Mivi" })),
  };
  if (name === "Purchase") params.transaction_id = d.order_id;
  g("event", GA_NAMES[name], params);
}


const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** Pravi fbq red i učitava Metin skript jednom (isto što radi njihov zvanični isečak), pa init. */
function ensureFbq(): Fbq | undefined {
  if (!PIXEL_ID || typeof window === "undefined") return;
  if (window.fbq) return window.fbq;
  const n: Fbq = function (...args: unknown[]) {
    if (typeof n.callMethod === "function") (n.callMethod as (...a: unknown[]) => void).apply(n, args);
    else n.queue!.push(args);
  };
  n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  window.fbq = n; window._fbq = n;
  const t = document.createElement("script");
  t.async = true;
  t.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(t);
  n("init", PIXEL_ID);
  return n;
}

/** Standardni Meta događaj. Purchase šalje i server (iz porudžbine), ovde samo pregledač, sa istim id. */
export function metaTrack(name: "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase", data?: Record<string, unknown>, id = newId()) {
  gaTrack(name, data);
  if (!PIXEL_ID) return;
  ensureFbq()?.("track", name, data ?? {}, { eventID: id });
  if (name === "Purchase") return;
  fetch("/api/meta", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, id, url: location.href, data }),
    keepalive: true,
  }).catch(() => {});
}

export function MetaPixel() {
  const path = usePathname();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if ((!PIXEL_ID && !GA_ID) || last.current === path) return;
    last.current = path;
    metaTrack("PageView");
  }, [path]);
  return null;
}

/** ViewContent kad se otvori stranica proizvoda. */
export function MetaViewContent({ id, title, price }: { id: string; title: string; price: number }) {
  useEffect(() => {
    metaTrack("ViewContent", { content_ids: [id], content_type: "product", content_name: title, value: price, currency: "RSD" });
  }, [id, title, price]);
  return null;
}
