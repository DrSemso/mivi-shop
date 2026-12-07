import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Porudžbina", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const s = await getSession();
  const p = s?.profile;
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-[36px]">Porudžbina</h1>
      <p className="mt-1 text-[14.5px] text-muted">Nalog nije potreban. Potvrdu dobijate na e-mail.</p>
      <div className="mt-8">
        <CheckoutForm
          signedIn={Boolean(s)}
          prefill={{ email: s?.email ?? "", full_name: p?.full_name ?? "", phone: p?.phone ?? "", address: p?.address ?? "", city: p?.city ?? "", postal_code: p?.postal_code ?? "" }}
        />
      </div>
    </div>
  );
}
