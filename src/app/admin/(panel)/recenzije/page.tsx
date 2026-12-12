import Link from "next/link";
import { adminReviews } from "@/lib/admin-data";
import { deleteReview, setReviewStatus } from "@/app/admin/actions";
import { date } from "@/lib/format";
import { REVIEW_STATUS_LABEL, type ReviewStatus } from "@/lib/types";
import { Stars } from "@/components/stars";

type P = { searchParams: Promise<{ status?: string }> };

export default async function Page({ searchParams }: P) {
  const { status } = await searchParams;
  const reviews = await adminReviews(status);
  const btn = "rounded-[8px] border border-line px-3 py-1.5 text-[13.5px] font-medium hover:border-ink";
  return (
    <div className="space-y-6">
      <div>
        <h1 className="h-display text-[32px]">Recenzije</h1>
        <p className="mt-2 max-w-[680px] text-[14.5px] text-muted">Ocene ostavljaju samo kupci isporučenih porudžbina (link stiže emailom kad porudžbinu označite kao Isporučena). Na sajtu se vide tek kad ih objavite.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/recenzije" className={`chip ${!status ? "chip-on" : ""}`}>Sve</Link>
        {Object.entries(REVIEW_STATUS_LABEL).map(([k, v]) => <Link key={k} href={`/admin/recenzije?status=${k}`} className={`chip ${status === k ? "chip-on" : ""}`}>{v}</Link>)}
      </div>
      <ul className="space-y-4">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-[12px] border border-line bg-paper p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{r.product ? <Link href={`/proizvod/${r.product.slug}`} target="_blank" className="hover:text-accent">{r.product.title}</Link> : "Obrisan proizvod"}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[13.5px] text-muted"><Stars value={r.rating} size={15} /> {r.name} · {date(r.created_at)}{r.size ? ` · vel. ${r.size}` : ""}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[12.5px] font-semibold ${r.status === "objavljena" ? "bg-success/15 text-success" : r.status === "na_cekanju" ? "bg-accent/15 text-accent" : "bg-surface text-muted"}`}>{REVIEW_STATUS_LABEL[r.status as ReviewStatus]}</span>
            </div>
            {r.body && <p className="mt-3 text-[14.5px]">{r.body}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {r.status !== "objavljena" && <form action={setReviewStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="objavljena" /><button className={`${btn} border-navy bg-navy text-on-btn`}>Objavi</button></form>}
              {r.status !== "sakrivena" && <form action={setReviewStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="sakrivena" /><button className={btn}>Sakrij</button></form>}
              <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><button className={`${btn} text-danger`}>Obriši</button></form>
            </div>
          </li>
        ))}
        {!reviews.length && <li className="rounded-[12px] border border-line bg-paper p-6 text-center text-muted">Još nema recenzija.</li>}
      </ul>
    </div>
  );
}
