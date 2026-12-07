import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { shop } from "@/shop.config";

export const metadata: Metadata = { title: "Hvala na porudžbini", robots: { index: false } };
type P = { searchParams: Promise<{ broj?: string }> };

export default async function Page({ searchParams }: P) {
  const { broj } = await searchParams;
  return (
    <div className="container-x max-w-[640px] py-16 text-center">
      <CheckCircle2 size={48} className="mx-auto text-success" strokeWidth={1.5} />
      <h1 className="h-display mt-5 text-[36px]">Hvala na porudžbini!</h1>
      {broj && <p className="mt-2 text-[16px]">Broj porudžbine: <b>#{broj.replace(/\D/g, "")}</b></p>}
      <p className="mt-4 text-[15.5px] text-muted">
        Potvrdu smo poslali na vaš e-mail. Paket stiže za {shop.shipping.deliveryTime}, a iznos plaćate kuriru pri preuzimanju.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/proizvodi" className="btn btn-accent">Nastavi kupovinu</Link>
        <Link href="/nalog" className="btn btn-outline">Moje porudžbine</Link>
      </div>
    </div>
  );
}
