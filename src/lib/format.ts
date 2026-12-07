import { shop } from "@/shop.config";

/** 5990 -> "5.990 din" */
export function money(n: number) {
  return `${new Intl.NumberFormat("sr-RS", { maximumFractionDigits: 0 }).format(Math.round(n))} din`;
}

export function date(iso: string) {
  return new Intl.DateTimeFormat("sr-RS", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

export function shippingFor(subtotal: number) {
  return subtotal >= shop.shipping.freeFrom ? 0 : shop.shipping.price;
}

/** "1.800", "1800", "1800,00" -> 1800 */
export function parseAmount(s: string): number | null {
  const t = s.trim().replace(/\s/g, "").replace(/din\.?$/i, "");
  if (!t) return null;
  const n = Number(t.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const ageLabel = (slug: string) => shop.ageGroups.find((a) => a.slug === slug)?.label ?? slug;
export const occasionLabel = (slug: string) => shop.occasions.find((o) => o.slug === slug)?.label ?? slug;
