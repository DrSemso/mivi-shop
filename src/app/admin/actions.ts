"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-data";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { sendStatusEmail } from "@/lib/email";
import { parseAmount, slugify } from "@/lib/format";
import type { Order, OrderStatus, SizeChart, SizeOption } from "@/lib/types";

export type FormState = { ok: boolean; message: string } | null;

const DEMO_MSG = "Demo režim: izmene se čuvaju tek kad se poveže baza (Supabase).";
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;

async function uniqueSlug(table: string, base: string, id?: string) {
  const db = createSupabaseAdmin();
  let slug = base || "proizvod";
  for (let i = 2; i < 50; i++) {
    const { data } = await db.from(table).select("id").eq("slug", slug).maybeSingle();
    if (!data || data.id === id) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

async function upload(file: File) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const db = createSupabaseAdmin();
  const { error } = await db.storage.from("products").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Slika nije učitana: " + error.message);
  return db.storage.from("products").getPublicUrl(path).data.publicUrl;
}

// Video ide direktno iz pregledača u Supabase (fajlovi do 100 MB), server samo izda potpisan link.
const VIDEO_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/`;
function cleanVideo(url: string) {
  return url && url.startsWith(VIDEO_PREFIX) ? url : null;
}

export async function createVideoUpload(ext: string): Promise<{ ok: true; path: string; token: string; url: string } | { ok: false; message: string }> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const safe = ["mp4", "mov", "webm"].includes(ext.toLowerCase()) ? ext.toLowerCase() : "mp4";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${safe}`;
  const db = createSupabaseAdmin();
  const { data, error } = await db.storage.from("videos").createSignedUploadUrl(path);
  if (error || !data) return { ok: false, message: "Video ne može da se pošalje: " + (error?.message ?? "nepoznata greška") };
  return { ok: true, path, token: data.token, url: db.storage.from("videos").getPublicUrl(path).data.publicUrl };
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// ---------- Proizvodi ----------
export async function saveProduct(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };

  const id = opt(f, "id") ?? undefined;
  const title = str(f, "title");
  const price = parseAmount(str(f, "price"));
  const compare = parseAmount(str(f, "compare_at_price"));
  if (!title) return { ok: false, message: "Upišite naziv." };
  if (price == null || Number.isNaN(price) || price < 0) return { ok: false, message: "Upišite ispravnu cenu (npr. 2490)." };

  const sizes = parseJson<SizeOption[]>(str(f, "sizes"), [])
    .map((s) => ({ label: String(s.label ?? "").trim(), stock: Math.max(0, Math.round(Number(s.stock) || 0)) }))
    .filter((s) => s.label);
  if (!sizes.length) return { ok: false, message: "Dodajte bar jednu veličinu sa stanjem." };
  if (new Set(sizes.map((s) => s.label)).size !== sizes.length) return { ok: false, message: "Dve veličine imaju isti naziv." };

  const rawChart = parseJson<SizeChart | null>(str(f, "size_chart"), null);
  const size_chart = rawChart && rawChart.columns?.some((c) => c.trim()) && rawChart.rows?.some((r) => r.some((c) => c.trim()))
    ? {
        columns: rawChart.columns.map((c) => String(c).trim()),
        rows: rawChart.rows.filter((r) => r.some((c) => String(c).trim())).map((r) => rawChart.columns.map((_, i) => String(r[i] ?? "").trim())),
      }
    : null;

  const { data: groups } = await createSupabaseAdmin().from("menu_groups").select("kind,slug");
  const known = (kind: string, slug: string) => (groups ?? []).some((g) => g.kind === kind && g.slug === slug);
  const ages = f.getAll("age_groups").map(String).filter((a) => known("uzrast", a));
  const occasions = f.getAll("occasions").map(String).filter((o) => known("prilika", o));

  try {
    // Redosled slika: postojeće (u redosledu iz forme), pa nove.
    const images = f.getAll("keep_images").map(String);
    for (const img of f.getAll("images")) if (img instanceof File && img.size > 0) images.push(await upload(img));

    const row = {
      title,
      slug: await uniqueSlug("products", slugify(str(f, "slug") || title), id),
      description: opt(f, "description"),
      price,
      compare_at_price: compare == null || Number.isNaN(compare) || compare <= price ? null : compare,
      images,
      video: cleanVideo(str(f, "video")),
      category_id: opt(f, "category_id"),
      age_groups: ages,
      occasions,
      color: opt(f, "color"),
      material: opt(f, "material"),
      care: opt(f, "care"),
      fit_note: opt(f, "fit_note"),
      sizes,
      size_chart,
      is_featured: f.get("is_featured") === "on",
      is_new: f.get("is_new") === "on",
      active: f.get("active") === "on",
    };
    const db = createSupabaseAdmin();
    let position: number | undefined;
    if (!id) {
      // Nov proizvod ide na početak svoje vrste; redosled se posle menja u "Raspored artikala".
      let q = db.from("products").select("position").order("position").limit(1);
      q = row.category_id ? q.eq("category_id", row.category_id) : q.is("category_id", null);
      const { data: first } = await q.maybeSingle();
      position = (first?.position ?? 1) - 1;
    }
    const { error } = id ? await db.from("products").update(row).eq("id", id) : await db.from("products").insert({ ...row, position });
    if (error) return { ok: false, message: "Nije sačuvano: " + error.message };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Greška pri čuvanju." };
  }
  revalidatePath("/", "layout");
  redirect("/admin/proizvodi?sacuvano=1");
}

export async function deleteProduct(f: FormData) {
  const admin = await requireAdmin();
  if (admin.demo) return;
  const id = str(f, "id");
  const db = createSupabaseAdmin();
  // Proizvod koji je već poručivan se sakriva umesto brisanja, da istorija porudžbina ostane.
  const { count } = await db.from("order_items").select("id", { count: "exact", head: true }).eq("product_id", id);
  if (count) await db.from("products").update({ active: false }).eq("id", id);
  else await db.from("products").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect("/admin/proizvodi?obrisano=1");
}

// ---------- Vrste proizvoda ----------
export async function saveCategory(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const id = opt(f, "id") ?? undefined;
  const name = str(f, "name");
  if (!name) return { ok: false, message: "Upišite naziv." };
  const db = createSupabaseAdmin();
  const row: { name: string; slug: string; description: string | null; sort?: number } = {
    name, slug: await uniqueSlug("categories", slugify(name), id), description: opt(f, "description"),
  };
  if (!id) {
    // Nova vrsta ide na kraj menija.
    const { data: last } = await db.from("categories").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
    row.sort = (last?.sort ?? 0) + 1;
  }
  const { error } = id ? await db.from("categories").update(row).eq("id", id) : await db.from("categories").insert(row);
  if (error) return { ok: false, message: "Nije sačuvano: " + error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Sačuvano." : `Dodato: ${name}` };
}

export async function deleteCategory(f: FormData) {
  const admin = await requireAdmin();
  if (admin.demo) return;
  // Artikli iz obrisane vrste ostaju u prodavnici, samo bez vrste.
  await createSupabaseAdmin().from("categories").delete().eq("id", str(f, "id"));
  revalidatePath("/", "layout");
}

/** Redosled vrsta u meniju: prima id-jeve redom kako treba da stoje. */
export async function saveCategoryOrder(ids: string[]): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const db = createSupabaseAdmin();
  for (const [i, id] of ids.entries()) {
    const { error } = await db.from("categories").update({ sort: i + 1 }).eq("id", id);
    if (error) return { ok: false, message: "Redosled nije sačuvan: " + error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Redosled je sačuvan." };
}

/** Raspored artikala unutar vrste: prima id-jeve artikala redom. */
export async function saveProductOrder(categoryId: string, ids: string[]): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const db = createSupabaseAdmin();
  for (const [i, id] of ids.entries()) {
    const { error } = await db.from("products").update({ position: i + 1 }).eq("id", id).eq("category_id", categoryId);
    if (error) return { ok: false, message: "Raspored nije sačuvan: " + error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Raspored je sačuvan i već se vidi u prodavnici." };
}

// ---------- Uzrasti i prilike ----------
const KINDS = ["uzrast", "prilika"] as const;

export async function saveGroup(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const id = opt(f, "id");
  const kind = str(f, "kind") as (typeof KINDS)[number];
  const label = str(f, "label");
  if (!KINDS.includes(kind)) return { ok: false, message: "Nepoznata vrsta." };
  if (!label) return { ok: false, message: "Upišite naziv." };
  const db = createSupabaseAdmin();
  const fields = { label, range: kind === "uzrast" ? opt(f, "range") : null, text: kind === "uzrast" ? opt(f, "text") : null };
  if (id) {
    // Slug (adresa stranice) ostaje isti i kad se naziv promeni, da linkovi i artikli ne pucaju.
    const { error } = await db.from("menu_groups").update(fields).eq("id", id);
    if (error) return { ok: false, message: "Nije sačuvano: " + error.message };
  } else {
    const base = slugify(label) || kind;
    const { data: taken } = await db.from("menu_groups").select("slug").eq("kind", kind);
    let slug = base;
    for (let i = 2; (taken ?? []).some((t) => t.slug === slug); i++) slug = `${base}-${i}`;
    const { data: last } = await db.from("menu_groups").select("sort").eq("kind", kind).order("sort", { ascending: false }).limit(1).maybeSingle();
    const { error } = await db.from("menu_groups").insert({ ...fields, kind, slug, sort: (last?.sort ?? 0) + 1 });
    if (error) return { ok: false, message: "Nije sačuvano: " + error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Sačuvano." : `Dodato: ${label}` };
}

export async function deleteGroup(f: FormData) {
  const admin = await requireAdmin();
  if (admin.demo) return;
  const db = createSupabaseAdmin();
  const { data: g } = await db.from("menu_groups").select("kind,slug").eq("id", str(f, "id")).maybeSingle();
  if (!g) return;
  // Skini oznaku sa artikala, pa obriši stavku iz menija. Artikli ostaju u prodavnici.
  const col = g.kind === "uzrast" ? "age_groups" : "occasions";
  const { data: prods } = await db.from("products").select(`id,${col}`).contains(col, [g.slug]);
  for (const p of (prods ?? []) as unknown as Record<string, string[] | string>[]) {
    await db.from("products").update({ [col]: (p[col] as string[]).filter((s) => s !== g.slug) }).eq("id", p.id as string);
  }
  await db.from("menu_groups").delete().eq("id", str(f, "id"));
  revalidatePath("/", "layout");
}

export async function saveGroupOrder(ids: string[]): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const db = createSupabaseAdmin();
  for (const [i, id] of ids.entries()) {
    const { error } = await db.from("menu_groups").update({ sort: i + 1 }).eq("id", id);
    if (error) return { ok: false, message: "Redosled nije sačuvan: " + error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Redosled je sačuvan." };
}

// ---------- Porudžbine ----------
export async function updateOrder(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const id = str(f, "id");
  const status = str(f, "status") as OrderStatus;
  const notify = f.get("notify") === "on";
  const db = createSupabaseAdmin();
  const { data: before } = await db.from("orders").select("status").eq("id", id).single();
  const { data, error } = await db.from("orders").update({ status, tracking_number: opt(f, "tracking_number") }).eq("id", id).select("*").single();
  if (error || !data) return { ok: false, message: "Nije sačuvano." };
  // Otkazivanje vraća komade na stanje (po veličini).
  if (status === "otkazana" && before?.status !== "otkazana") {
    const { data: items } = await db.from("order_items").select("product_id,size,quantity").eq("order_id", id);
    for (const i of items ?? []) if (i.product_id) await db.rpc("adjust_size_stock", { p_id: i.product_id, p_size: i.size, delta: i.quantity });
    revalidatePath("/", "layout");
  }
  if (notify && before?.status !== status) await sendStatusEmail(data as Order);
  revalidatePath("/admin/narudzbe");
  revalidatePath(`/admin/narudzbe/${id}`);
  return { ok: true, message: notify && before?.status !== status ? "Sačuvano, kupcu je poslat e-mail." : "Sačuvano." };
}

// ---------- Sadržaj sajta (tekstovi) ----------
export async function saveContent(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (admin.demo) return { ok: false, message: DEMO_MSG };
  const { mergeContent } = await import("@/lib/content");
  const content = mergeContent(parseJson<unknown>(str(f, "content"), null));
  try {
    const img = f.get("hero_image");
    if (img instanceof File && img.size > 0) content.hero.image = await upload(img);
    for (const f2 of f.getAll("ig_images")) {
      if (f2 instanceof File && f2.size > 0 && content.instagram.posts.length < 8) content.instagram.posts.push(await upload(f2));
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Slika nije učitana." };
  }
  const { error } = await createSupabaseAdmin().from("site_content").upsert({ key: "site", value: content, updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: "Nije sačuvano: " + error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Sačuvano. Izmene su odmah na sajtu." };
}

// ---------- Recenzije ----------
export async function setReviewStatus(f: FormData) {
  const admin = await requireAdmin();
  if (admin.demo) return;
  const status = str(f, "status");
  if (!["na_cekanju", "objavljena", "sakrivena"].includes(status)) return;
  await createSupabaseAdmin().from("reviews").update({ status }).eq("id", str(f, "id"));
  revalidatePath("/", "layout");
}

export async function deleteReview(f: FormData) {
  const admin = await requireAdmin();
  if (admin.demo) return;
  await createSupabaseAdmin().from("reviews").delete().eq("id", str(f, "id"));
  revalidatePath("/", "layout");
}
