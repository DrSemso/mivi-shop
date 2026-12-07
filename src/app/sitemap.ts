import type { MetadataRoute } from "next";
import { getCategories, getProductSlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { shop } from "@/shop.config";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProductSlugs(), getCategories()]);
  const url = (path: string) => `${SITE_URL}${path}`;
  const pages = ["/", "/proizvodi", "/novo", "/akcija", "/dostava-i-placanje", "/vodic-za-velicine", "/cesta-pitanja"];
  return [
    ...pages.map((p) => ({ url: url(p), changeFrequency: "daily" as const, priority: p === "/" ? 1 : 0.7 })),
    ...shop.ageGroups.map((a) => ({ url: url(`/uzrast/${a.slug}`), changeFrequency: "daily" as const, priority: 0.9 })),
    ...shop.occasions.map((o) => ({ url: url(`/prilika/${o.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...categories.map((c) => ({ url: url(`/kategorija/${c.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: url(`/proizvod/${p.slug}`), lastModified: p.updated_at ?? undefined, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
