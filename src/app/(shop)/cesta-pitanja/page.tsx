import type { Metadata } from "next";
import { shop } from "@/shop.config";
import { JsonLd } from "@/lib/seo";

export const metadata: Metadata = { title: "Česta pitanja", alternates: { canonical: "/cesta-pitanja" } };

export default function Page() {
  return (
    <div className="container-x max-w-[760px] py-12">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: shop.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <h1 className="h-display text-[40px]">Česta pitanja</h1>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {shop.faq.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
            <p className="mt-2 text-[15px] text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
