"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { isDemo } from "@/lib/env";
import { sendReviewNotice } from "@/lib/email";

export type ReviewState = { ok: boolean; message: string } | null;

export async function submitReview(_: ReviewState, f: FormData): Promise<ReviewState> {
  if (isDemo) return { ok: false, message: "Demo režim: ocene rade kad se poveže baza." };
  const orderId = String(f.get("order_id") ?? "");
  const productId = String(f.get("product_id") ?? "");
  const rating = Math.round(Number(f.get("rating")));
  const name = String(f.get("name") ?? "").trim().slice(0, 40);
  const body = String(f.get("body") ?? "").trim().slice(0, 1500) || null;
  if (!(rating >= 1 && rating <= 5)) return { ok: false, message: "Izaberite ocenu od 1 do 5 zvezdica." };
  if (!name) return { ok: false, message: "Upišite ime koje će stajati uz ocenu." };

  const db = createSupabaseAdmin();
  const { data: order } = await db.from("orders").select("id,number,status,order_items(product_id,title,size)").eq("id", orderId).maybeSingle();
  const item = order?.order_items?.find((i: { product_id: string | null }) => i.product_id === productId);
  if (!order || !item) return { ok: false, message: "Ova porudžbina ne sadrži taj artikal." };
  if (order.status !== "isporucena") return { ok: false, message: "Ocenu možete ostaviti kad porudžbina stigne." };

  const { error } = await db.from("reviews").insert({ product_id: productId, order_id: orderId, name, rating, body, size: item.size });
  if (error) return { ok: false, message: error.code === "23505" ? "Ovaj artikal ste već ocenili. Hvala!" : "Ocena nije sačuvana, pokušajte ponovo." };
  await sendReviewNotice({ product: item.title, rating, name, body, orderNumber: order.number }).catch(() => {});
  revalidatePath(`/recenzija/${orderId}`);
  return { ok: true, message: "Hvala! Ocena će se pojaviti na sajtu posle provere." };
}
