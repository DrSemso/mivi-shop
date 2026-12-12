import type { Metadata } from "next";
import { shop } from "@/shop.config";
import { SITE_URL } from "./env";

type SP = Record<string, string | string[] | undefined>;

/** Kanonski URL za listu: filteri i sortiranje upućuju na čistu stranicu, strane 2, 3… imaju svoj URL. */
export function listingMeta(path: string, title: string, sp: SP, description?: string | null): Metadata {
  const page = Math.max(1, Number(sp.strana) || 1);
  const canonical = page > 1 ? `${path}?strana=${page}` : path;
  const fullTitle = page > 1 ? `${title}, strana ${page}` : title;
  return { title: fullTitle, description: description ?? undefined, alternates: { canonical }, openGraph: { title: fullTitle, url: canonical } };
}

export function siteJsonLd(contact: { email: string; phone: string } = shop.contact) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ClothingStore",
      "@id": `${SITE_URL}/#store`,
      name: shop.name,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/mivi-logo.png`,
      description: shop.description,
      ...(contact.email ? { email: contact.email } : {}),
      ...(contact.phone ? { telephone: contact.phone } : {}),
      address: { "@type": "PostalAddress", addressCountry: "RS" },
      paymentAccepted: "Cash on delivery",
      currenciesAccepted: "RSD",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: shop.name,
      url: SITE_URL,
      inLanguage: "sr",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/pretraga?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, ...(it.path ? { item: `${SITE_URL}${it.path}` } : {}) })),
  };
}

export const JsonLd = ({ data }: { data: unknown }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
