import "server-only";
import { redirect } from "next/navigation";
import { demoCategories, demoProducts } from "./demo-catalog";
import { isDemo } from "./env";
import { getSession } from "./auth";
import { defaultGroups, normalize } from "./data";
import { createSupabaseAdmin } from "./supabase/server";
import type { Category, MenuGroup, Order, Product } from "./types";

// Podaci za admin panel. Svaka funkcija prvo proverava admin prava. U demo režimu čita primer i ne upisuje.

export async function requireAdmin() {
  if (isDemo) return { email: "demo@mivi.rs", demo: true as const };
  const s = await getSession();
  if (!s) redirect("/admin/prijava");
  if (!s.isAdmin) redirect("/admin/prijava?nema-pristupa=1");
  return { email: s.email, demo: false as const };
}

export const DEMO_ORDERS: Order[] = [
  {
    id: "00000000-0000-4000-a000-000000001001", number: 1001, user_id: null, email: "jelena@primer.rs", full_name: "Jelena Petrović",
    phone: "064 000 0000", address: "Bulevar oslobođenja 12", city: "Novi Sad", postal_code: "21000", note: "Molim dostavu posle 16h.",
    subtotal: 6280, shipping: 0, total: 6280, status: "nova", tracking_number: null, created_at: new Date(Date.now() - 3600e3).toISOString(),
    order_items: [
      { id: "i1", order_id: "", product_id: null, title: "Oxford košulja Luka", size: "8 god / 128", price: 2790, quantity: 1 },
      { id: "i2", order_id: "", product_id: null, title: "Pleteni džemper Teodor", size: "8 god / 128", price: 3490, quantity: 1 },
    ],
  },
];

export async function adminProducts(q?: string): Promise<Product[]> {
  await requireAdmin();
  if (isDemo) return q ? demoProducts.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())) : demoProducts;
  let req = createSupabaseAdmin().from("products").select("*, category:categories(name,slug)").order("created_at", { ascending: false }).limit(1000);
  if (q) req = req.ilike("title", `%${q.replace(/[%_,()]/g, " ")}%`);
  const { data, error } = await req;
  if (error) throw error;
  return (data as Product[]).map(normalize);
}

export async function adminProduct(id: string): Promise<Product | null> {
  await requireAdmin();
  if (isDemo) return demoProducts.find((p) => p.id === id) ?? null;
  const { data } = await createSupabaseAdmin().from("products").select("*").eq("id", id).maybeSingle();
  return data ? normalize(data as Product) : null;
}

export async function adminCategories(): Promise<(Category & { count: number })[]> {
  await requireAdmin();
  if (isDemo) return demoCategories.map((c) => ({ ...c, count: demoProducts.filter((p) => p.category_id === c.id).length }));
  const db = createSupabaseAdmin();
  const [{ data, error }, { data: rows }] = await Promise.all([
    db.from("categories").select("*").order("sort").order("name"),
    db.from("products").select("category_id").range(0, 4999),
  ]);
  if (error) throw error;
  const counts = new Map<string, number>();
  for (const r of rows ?? []) if (r.category_id) counts.set(r.category_id, (counts.get(r.category_id) ?? 0) + 1);
  return (data as Category[]).map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }));
}

type CountedGroup = MenuGroup & { count: number };

/** Uzrasti i prilike za admin, sa brojem artikala u svakom. */
export async function adminGroups(): Promise<{ ages: CountedGroup[]; occasions: CountedGroup[] }> {
  await requireAdmin();
  let groups = defaultGroups();
  let rows: { age_groups: string[]; occasions: string[] }[] = demoProducts;
  if (!isDemo) {
    const db = createSupabaseAdmin();
    const [{ data, error }, { data: prods }] = await Promise.all([
      db.from("menu_groups").select("*").order("sort").order("label"),
      db.from("products").select("age_groups,occasions").range(0, 4999),
    ]);
    if (error) throw error;
    groups = data as MenuGroup[];
    rows = prods ?? [];
  }
  const count = (g: MenuGroup) => rows.filter((r) => (g.kind === "uzrast" ? r.age_groups : r.occasions)?.includes(g.slug)).length;
  const withCount = groups.map((g) => ({ ...g, count: count(g) }));
  return { ages: withCount.filter((g) => g.kind === "uzrast"), occasions: withCount.filter((g) => g.kind === "prilika") };
}

/** Vrsta i njeni artikli po redosledu iz prodavnice (position). */
export async function adminCategoryWithProducts(id: string): Promise<{ category: Category; products: Product[] } | null> {
  await requireAdmin();
  if (isDemo) {
    const category = demoCategories.find((c) => c.id === id);
    if (!category) return null;
    const products = demoProducts.filter((p) => p.category_id === id).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    return { category, products };
  }
  const db = createSupabaseAdmin();
  const { data: category } = await db.from("categories").select("*").eq("id", id).maybeSingle();
  if (!category) return null;
  const { data, error } = await db.from("products").select("*").eq("category_id", id)
    .order("position").order("created_at", { ascending: false }).limit(1000);
  if (error) throw error;
  return { category: category as Category, products: (data as Product[]).map(normalize) };
}

/** Poslednji uneti proizvodi koji imaju tabelu mera, da se tabela može kopirati u novi model. */
export async function adminChartTemplates(): Promise<{ id: string; title: string; size_chart: Product["size_chart"]; sizes: Product["sizes"] }[]> {
  const list = await adminProducts();
  return list.filter((p) => p.size_chart?.rows?.length).slice(0, 30).map((p) => ({ id: p.id, title: p.title, size_chart: p.size_chart, sizes: p.sizes }));
}

export async function adminOrders(status?: string): Promise<Order[]> {
  await requireAdmin();
  if (isDemo) return status ? DEMO_ORDERS.filter((o) => o.status === status) : DEMO_ORDERS;
  let req = createSupabaseAdmin().from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(300);
  if (status) req = req.eq("status", status);
  const { data, error } = await req;
  if (error) throw error;
  return data as Order[];
}

export async function adminOrder(id: string): Promise<Order | null> {
  await requireAdmin();
  if (isDemo) return DEMO_ORDERS.find((o) => o.id === id) ?? null;
  const { data } = await createSupabaseAdmin().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  return data as Order | null;
}

export async function adminReviews(status?: string): Promise<import("./types").Review[]> {
  await requireAdmin();
  if (isDemo) return [];
  let req = createSupabaseAdmin().from("reviews").select("*, product:products(title,slug)").order("created_at", { ascending: false }).limit(500);
  if (status) req = req.eq("status", status);
  const { data, error } = await req;
  if (error) return []; // tabela još ne postoji ili privremena greška: prazan spisak umesto pada stranice
  return data as import("./types").Review[];
}
