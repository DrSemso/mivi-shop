import "server-only";
import { redirect } from "next/navigation";
import { demoCategories, demoProducts } from "./demo-catalog";
import { isDemo } from "./env";
import { getSession } from "./auth";
import { normalize } from "./data";
import { createSupabaseAdmin } from "./supabase/server";
import type { Category, Order, Product } from "./types";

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

export async function adminCategories(): Promise<Category[]> {
  await requireAdmin();
  if (isDemo) return demoCategories;
  const { data, error } = await createSupabaseAdmin().from("categories").select("*").order("sort").order("name");
  if (error) throw error;
  return data as Category[];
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
