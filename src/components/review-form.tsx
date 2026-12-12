"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/app/(shop)/recenzija/actions";

export function ReviewForm({ orderId, productId, defaultName }: { orderId: string; productId: string; defaultName: string }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  if (state?.ok) return <p className="rounded-[10px] bg-success/10 p-4 text-[14.5px] text-success">{state.message}</p>;
  const shown = hover || rating;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="order_id" value={orderId} />
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <div>
        <span className="label">Ocena</span>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" aria-label={`${i} od 5`} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} className="p-0.5">
              <Star size={30} strokeWidth={1.5} className={i <= shown ? "fill-[#c8643b] text-[#c8643b]" : "text-[#c8643b]/45"} />
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="label">Komentar (nije obavezno)</span>
        <textarea name="body" rows={3} maxLength={1500} className="input" placeholder="Kako stoji, kakav je materijal, da li je veličina odgovarala…" />
      </label>
      <label className="block">
        <span className="label">Ime uz ocenu</span>
        <input name="name" defaultValue={defaultName} maxLength={40} className="input" />
      </label>
      <button disabled={pending || !rating} className="btn btn-dark">{pending ? "Šaljem…" : "Pošalji ocenu"}</button>
      {state && !state.ok && <p className="text-[14px] text-danger">{state.message}</p>}
    </form>
  );
}
