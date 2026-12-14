import "server-only";
import { cache } from "react";
import { demoCategories, demoProducts } from "./demo-catalog";
import { isDemo } from "./env";
import { createSupabasePublic } from "./supabase/server";
import type { Category, MenuGroup, Product } from "./types";
import { shop } from "@/shop.config";

// Čitanje kataloga. Sa podešenim Supabase-om ide u bazu, bez njega čita primer kataloga.

const SELECT = "*, category:categories(name,slug)";

export type ProductSort = "preporuceno" | "novo" | "popularno" | "cena-rastuce" | "cena-opadajuce";

export type ProductQuery = {
  categoryId?: string;
  age?: string;
  occasion?: string;
  size?: string;
  featured?: boolean;
  isNew?: boolean;
  onSale?: boolean;
  q?: string;
  excludeId?: string;
  sort?: ProductSort;
  limit?: number;
  page?: number;
};

export function normalize(p: Product): Product {
  return {
    ...p,
    price: Number(p.price),
    compare_at_price: p.compare_at_price == null ? null : Number(p.compare_at_price),
    sizes: Array.isArray(p.sizes) ? p.sizes.map((s) => ({ label: String(s.label), stock: Number(s.stock) || 0 })) : [],
    images: p.images ?? [],
    video: p.video ?? null,
    age_groups: p.age_groups ?? [],
    occasions: p.occasions ?? [],
  };
}

export const getCategories = cache(async (): Promise<Category[]> => {
  if (isDemo) return demoCategories;
  const { data, error } = await createSupabasePublic().from("categories").select("*").order("sort").order("name");
  if (error) throw error;
  return data as Category[];
});

/** Uzrasti i prilike iz baze (admin ih uređuje). Bez baze, ili ako tabela još ne postoji, čita podrazumevane iz shop.config. */
export function defaultGroups(): MenuGroup[] {
  return [
    ...shop.ageGroups.map((a, i) => ({ id: `u-${a.slug}`, kind: "uzrast" as const, slug: a.slug, label: a.label, range: a.range, text: a.text, sort: i + 1 })),
    ...shop.occasions.map((o, i) => ({ id: `p-${o.slug}`, kind: "prilika" as const, slug: o.slug, label: o.label, range: null, text: null, sort: i + 1 })),
  ];
}

export const getGroups = cache(async (): Promise<{ ages: MenuGroup[]; occasions: MenuGroup[] }> => {
  let all = defaultGroups();
  if (!isDemo) {
    const { data, error } = await createSupabasePublic().from("menu_groups").select("*").order("sort").order("label");
    if (!error && data) all = data as MenuGroup[];
  }
  return { ages: all.filter((g) => g.kind === "uzrast"), occasions: all.filter((g) => g.kind === "prilika") };
});

export async function getCategoryBySlug(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export function fold(s: string) {
  return s.toLowerCase().replace(/đ/g, "dj").normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const hasSize = (p: Product, size: string) => p.sizes.some((s) => s.label === size && s.stock > 0);

export async function getProducts(query: ProductQuery = {}): Promise<{ items: Product[]; total: number }> {
  const { sort = "preporuceno", limit = 24, page = 1 } = query;

  let items: Product[];
  let total: number | null = null;
  if (isDemo) {
    items = demoProducts.filter((p) => p.active);
  } else {
    let req = createSupabasePublic().from("products").select(SELECT, { count: "exact" }).eq("active", true);
    if (query.categoryId) req = req.eq("category_id", query.categoryId);
    if (query.age) req = req.contains("age_groups", [query.age]);
    if (query.occasion) req = req.contains("occasions", [query.occasion]);
    if (query.featured) req = req.eq("is_featured", true);
    if (query.isNew) req = req.eq("is_new", true);
    if (query.onSale) req = req.not("compare_at_price", "is", null);
    if (query.excludeId) req = req.neq("id", query.excludeId);
    if (query.q) req = req.ilike("search_text", `%${fold(query.q).replace(/[%_,()]/g, " ")}%`);
    const order: Record<ProductSort, [string, boolean]> = {
      preporuceno: ["position", true],
      novo: ["created_at", false],
      popularno: ["is_featured", false],
      "cena-rastuce": ["price", true],
      "cena-opadajuce": ["price", false],
    };
    const [col, asc] = order[sort];
    req = req.order(col, { ascending: asc }).order("created_at", { ascending: false });
    // Filter po veličini se radi posle čitanja (veličine su u JSON-u), pa tada čitamo širi skup.
    if (!query.size) req = req.range((page - 1) * limit, page * limit - 1);
    else req = req.range(0, 999);
    const { data, error, count } = await req;
    if (error) throw error;
    items = (data as Product[]).map(normalize);
    total = query.size ? null : count ?? items.length;
  }

  if (isDemo) {
    if (query.categoryId) items = items.filter((p) => p.category_id === query.categoryId);
    if (query.age) items = items.filter((p) => p.age_groups.includes(query.age!));
    if (query.occasion) items = items.filter((p) => p.occasions.includes(query.occasion!));
    if (query.featured) items = items.filter((p) => p.is_featured);
    if (query.isNew) items = items.filter((p) => p.is_new);
    if (query.excludeId) items = items.filter((p) => p.id !== query.excludeId);
    if (query.q) {
      const q = fold(query.q);
      items = items.filter((p) => fold(`${p.title} ${p.color ?? ""} ${p.category?.name ?? ""}`).includes(q));
    }
    items.sort((a, b) =>
      sort === "cena-rastuce" ? a.price - b.price
      : sort === "cena-opadajuce" ? b.price - a.price
      : sort === "popularno" ? Number(b.is_featured) - Number(a.is_featured)
      : sort === "preporuceno" ? (a.position ?? 0) - (b.position ?? 0) || b.created_at.localeCompare(a.created_at)
      : b.created_at.localeCompare(a.created_at),
    );
  }
  if (query.onSale) items = items.filter((p) => p.compare_at_price && p.compare_at_price > p.price);
  if (query.size) items = items.filter((p) => hasSize(p, query.size!));
  if (total == null || isDemo) {
    total = items.length;
    items = items.slice((page - 1) * limit, page * limit);
  }
  return { items, total };
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  if (isDemo) return demoProducts.find((p) => p.slug === slug && p.active) ?? null;
  const { data } = await createSupabasePublic().from("products").select(SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  return data ? normalize(data as Product) : null;
});

/** Sve veličine koje postoje u katalogu, za filter. */
export const getAllSizes = cache(async (): Promise<string[]> => {
  const rows = isDemo
    ? demoProducts
    : ((await createSupabasePublic().from("products").select("sizes").eq("active", true).range(0, 1999)).data ?? []);
  const set = new Set<string>();
  rows.forEach((r) => (Array.isArray(r.sizes) ? r.sizes : []).forEach((s: { label: string }) => set.add(s.label)));
  // Sortira po prvom broju u oznaci: "62", "6 god / 116", "8 god / 128"... bebe (cm) pa deca (godine).
  const key = (s: string) => {
    const m = s.match(/\d+/);
    const v = m ? Number(m[0]) : 999;
    return /god/i.test(s) ? 1000 + v : v;
  };
  return [...set].sort((a, b) => key(a) - key(b));
});

export async function getProductSlugs(): Promise<{ slug: string; updated_at: string | null }[]> {
  if (isDemo) return demoProducts.map((p) => ({ slug: p.slug, updated_at: null }));
  const { data, error } = await createSupabasePublic().from("products").select("slug, updated_at").eq("active", true).range(0, 9999);
  if (error) throw error;
  return data ?? [];
}
