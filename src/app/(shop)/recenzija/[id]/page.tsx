import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { isDemo } from "@/lib/env";
import { shortName } from "@/lib/reviews";
import { ReviewForm } from "@/components/review-form";
import { Stars } from "@/components/stars";

export const metadata: Metadata = { title: "Ocenite kupljene artikle", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Item = { product_id: string | null; title: string; size: string; product: { slug: string; images: string[] } | null };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (isDemo || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = createSupabaseAdmin();
  const { data: order } = await db
    .from("orders")
    .select("id,number,full_name,status,order_items(product_id,title,size,product:products(slug,images))")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();
  const { data: done } = await db.from("reviews").select("product_id,rating").eq("order_id", id);
  const rated = new Map((done ?? []).map((r) => [r.product_id, r.rating]));
  const seen = new Set<string>();
  const items = ((order.order_items ?? []) as unknown as Item[]).filter((i) => i.product_id && !seen.has(i.product_id) && seen.add(i.product_id));

  return (
    <div className="container-x max-w-[760px] py-12">
      <h1 className="h-display text-[36px]">Kako vam se dopada?</h1>
      <p className="mt-2 text-[15.5px] text-muted">Porudžbina #{order.number}. Vaša ocena pomaže drugim roditeljima da izaberu, a nama da budemo bolji.</p>
      {order.status !== "isporucena" ? (
        <p className="mt-8 rounded-[12px] bg-surface p-5 text-[15px]">Ocenu možete ostaviti kad porudžbina stigne. Javićemo vam se emailom.</p>
      ) : (
        <ul className="mt-8 space-y-6">
          {items.map((i) => (
            <li key={i.product_id} className="rounded-[14px] border border-line bg-card p-5 sm:p-6">
              <div className="flex items-center gap-4">
                {i.product?.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.product.images[0]} alt="" className="h-20 w-16 shrink-0 rounded-[8px] object-cover" />
                )}
                <div>
                  <p className="font-semibold">{i.product ? <Link href={`/proizvod/${i.product.slug}`} className="hover:text-accent">{i.title}</Link> : i.title}</p>
                  <p className="text-[13.5px] text-muted">Veličina {i.size}</p>
                </div>
              </div>
              <div className="mt-5">
                {rated.has(i.product_id) ? (
                  <p className="flex items-center gap-2 text-[14.5px] text-muted"><Stars value={rated.get(i.product_id)!} /> Već ste ocenili ovaj artikal. Hvala!</p>
                ) : (
                  <ReviewForm orderId={order.id} productId={i.product_id!} defaultName={shortName(order.full_name)} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
