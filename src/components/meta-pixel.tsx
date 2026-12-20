"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Meta Pixel u pregledaču + isti događaj serveru (/api/meta → Conversions API), sa zajedničkim event_id.
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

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
    if (!PIXEL_ID || last.current === path) return;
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
