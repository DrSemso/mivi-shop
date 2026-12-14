import { cache } from "react";
import { shop } from "@/shop.config";
import { isDemo } from "./env";
import { createSupabasePublic } from "./supabase/server";

// Tekstovi sajta koje vlasnik menja u adminu (Sadržaj sajta). Podrazumevane vrednosti su u shop.config.ts;
// sačuvane izmene su u tabeli site_content (ključ "site") i imaju prednost.

export type SiteContent = {
  announcements: string[];
  hero: { eyebrow: string; title: string; text: string; primaryLabel: string; secondaryLabel: string; image: string; imageAlt: string };
  advantages: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  contact: { email: string; phone: string; whatsapp: string; instagram: string };
  footerText: string;
  /** Sekcija pred kraj početne: slike objava sa Instagrama, klik vodi na profil (contact.instagram). */
  instagram: { title: string; text: string; posts: string[] };
};

export function defaultContent(): SiteContent {
  return {
    announcements: [...shop.announcements],
    hero: {
      eyebrow: shop.hero.eyebrow,
      title: shop.hero.title,
      text: shop.hero.text,
      primaryLabel: shop.hero.primary.label,
      secondaryLabel: shop.hero.secondary.label,
      image: shop.hero.image,
      imageAlt: shop.hero.imageAlt,
    },
    advantages: shop.advantages.map((a) => ({ ...a })),
    faq: shop.faq.map((f) => ({ ...f })),
    contact: { ...shop.contact },
    footerText: "Udobna i kvalitetna odeća za dečake od 9 meseci do 6 godina.",
    instagram: {
      title: "Pratite nas na Instagramu",
      text: "Novi modeli, kombinacije i naši mali modeli prvo stižu na Instagram.",
      posts: [1, 2, 3, 4].map((i) => `/instagram/mivi-${i}.webp`),
    },
  };
}

/** Spaja sačuvano sa podrazumevanim: polje koje fali ili nije tekst ostaje podrazumevano. */
export function mergeContent(saved: unknown): SiteContent {
  const d = defaultContent();
  if (!saved || typeof saved !== "object") return d;
  const s = saved as Partial<SiteContent>;
  const txt = (v: unknown, fb: string) => (typeof v === "string" ? v : fb);
  const obj = <T extends Record<string, string>>(v: unknown, fb: T): T =>
    Object.fromEntries(Object.entries(fb).map(([k, x]) => [k, txt((v as Record<string, unknown> | undefined)?.[k], x)])) as T;
  return {
    announcements: Array.isArray(s.announcements) ? s.announcements.map(String).filter((a) => a.trim()) : d.announcements,
    hero: obj(s.hero, d.hero),
    advantages: Array.isArray(s.advantages) ? s.advantages.map((a) => obj(a, { title: "", text: "" })).filter((a) => a.title.trim()) : d.advantages,
    faq: Array.isArray(s.faq) ? s.faq.map((f) => obj(f, { q: "", a: "" })).filter((f) => f.q.trim() && f.a.trim()) : d.faq,
    contact: obj(s.contact, d.contact),
    footerText: txt(s.footerText, d.footerText),
    instagram: (() => {
      const ig = (s.instagram ?? {}) as Partial<SiteContent["instagram"]>;
      return {
        title: txt(ig.title, d.instagram.title),
        text: txt(ig.text, d.instagram.text),
        posts: Array.isArray(ig.posts) ? ig.posts.filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 8) : d.instagram.posts,
      };
    })(),
  };
}

export const getContent = cache(async (): Promise<SiteContent> => {
  if (isDemo) return defaultContent();
  try {
    const { data } = await createSupabasePublic().from("site_content").select("value").eq("key", "site").maybeSingle();
    return mergeContent(data?.value);
  } catch {
    return defaultContent();
  }
});
