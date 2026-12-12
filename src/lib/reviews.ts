import { cache } from "react";
import { isDemo } from "./env";
import { createSupabasePublic } from "./supabase/server";
import type { Review } from "./types";

/** Objavljene recenzije jednog proizvoda, najnovije prve, sa prosekom. */
export const getProductReviews = cache(async (productId: string) => {
  if (isDemo) return { items: [] as Review[], count: 0, avg: 0 };
  const { data } = await createSupabasePublic()
    .from("reviews")
    .select("id,product_id,order_id,name,rating,body,size,status,created_at")
    .eq("product_id", productId)
    .eq("status", "objavljena")
    .order("created_at", { ascending: false })
    .limit(100);
  const items = (data ?? []) as Review[];
  const avg = items.length ? items.reduce((s, r) => s + r.rating, 0) / items.length : 0;
  return { items, count: items.length, avg: Math.round(avg * 10) / 10 };
});

/** "Jelena Petrović" -> "Jelena P." */
export function shortName(full: string) {
  const [first, ...rest] = full.trim().split(/\s+/);
  const last = rest.pop();
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}
