"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { konv, trackingOn } from "@/lib/tracking";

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
function gaTrack(name: keyof typeof GA_NAMES, data: Record<string, unknown> | undefined, page: { page_location: string; page_title: string }) {
  const g = ensureGtag();
  if (!g) return;
  if (name === "PageView") return g("event", "page_view", page);
  const params: Record<string, unknown> = gaParams(data ?? {});
  if (name === "Purchase") params.transaction_id = data?.order_id;
  g("event", GA_NAMES[name], params);
}

function gaParams(d: Record<string, unknown>) {
  const contents = (d.contents as { id: string; quantity: number; item_price: number }[] | undefined) ??
    ((d.content_ids as string[] | undefined) ?? []).map((id) => ({ id, quantity: 1, item_price: Number(d.value) || 0 }));
  return {
    currency: "RSD",
    value: Number(d.value) || 0,
    items: contents.map((c) => ({ item_id: c.id, item_name: (d.content_name as string) ?? undefined, price: c.item_price, quantity: c.quantity, item_brand: "Mivi" })),
  };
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

// Kad je alat za merenje uključen, piksel i GA4 čekaju saglasnost: null = još nema izbora, događaji čekaju u redu.
let consent: boolean | null = trackingOn ? null : true;
let waiting: (() => void)[] = [];

/** Poziva ga traka za kolačiće. Odbijanje i povlačenje gase slanje i brišu kolačiće za merenje. */
export function applyConsent(granted: boolean) {
  consent = granted;
  konv(["consent", granted]);
  if (GA_ID) (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = !granted;
  window.fbq?.("consent", granted ? "grant" : "revoke");
  const queued = waiting;
  waiting = [];
  if (granted) return queued.forEach((run) => run());
  const host = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split("; ")) {
    const name = c.split("=")[0];
    if (!/^(_fbp|_fbc|_ga(_.*)?)$/.test(name)) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/** Podaci u obliku koji prima alat za merenje. */
function konvData(data?: Record<string, unknown>) {
  if (!data) return undefined;
  const { items, value, currency } = gaParams(data);
  return { value, currency, items: items.map((i) => ({ id: i.item_id, name: i.item_name, quantity: i.quantity, price: i.price })) };
}

/** Standardni Meta događaj. Purchase šalje i server (iz porudžbine), ovde samo pregledač, sa istim id. */
export function metaTrack(name: "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase", data?: Record<string, unknown>, id = newId()) {
  const page = { page_location: location.href, page_title: document.title };
  const inBrowser = () => {
    gaTrack(name, data, page);
    ensureFbq()?.("track", name, data ?? {}, { eventID: id });
  };
  if (consent) inBrowser();
  else if (consent === null && waiting.length < 20) waiting.push(inBrowser);
  if (name === "Purchase") return;
  // Serverski deo ide ili preko alata za merenje ili direktno, nikad oba.
  if (trackingOn) return konv(["track", GA_NAMES[name], konvData(data), id]);
  if (!PIXEL_ID) return;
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
    if ((!PIXEL_ID && !GA_ID && !trackingOn) || last.current === path) return;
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
