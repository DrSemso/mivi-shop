import type { Metadata } from "next";
import { shop } from "@/shop.config";
import { money } from "@/lib/format";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Dostava i plaćanje", description: "Plaćanje pouzećem, dostava širom Srbije, besplatna dostava preko 7.000 din, zamena veličine u roku od 14 dana.", alternates: { canonical: "/dostava-i-placanje" } };

export default async function Page() {
  const s = shop.shipping;
  const { contact } = await getContent();
  const blocks = [
    ["Plaćanje", "Plaćanje je isključivo pouzećem: iznos plaćate kuriru u gotovini kad paket stigne. Ne treba vam kartica ni nalog."],
    ["Dostava", `Šaljemo širom Srbije. Dostava traje ${s.deliveryTime} od potvrde porudžbine. Cena dostave je ${money(s.price)}, a za porudžbine preko ${money(s.freeFrom)} dostava je besplatna.`],
    ["Zamena veličine", `Ako veličina ne odgovara, menjamo je u roku od ${s.exchangeDays} dana od prijema. Proizvod treba da bude nenošen, sa etiketom. Pozovite nas ili pišite na ${contact.phone || contact.email} i dogovorićemo zamenu.`],
    ["Povraćaj", `Proizvod možete vratiti u roku od ${s.exchangeDays} dana od prijema, u skladu sa Zakonom o zaštiti potrošača. Troškove povraćaja snosi kupac.`],
  ];
  return (
    <div className="container-x max-w-[760px] py-12">
      <h1 className="h-display text-[40px]">Dostava i plaćanje</h1>
      <div className="mt-8 space-y-8">
        {blocks.map(([h, t]) => (
          <section key={h}>
            <h2 className="font-serif text-[22px] font-semibold text-navy">{h}</h2>
            <p className="mt-2 text-[15.5px]">{t}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
