import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { trackingOn } from "@/lib/tracking";

export const metadata: Metadata = { title: "Politika privatnosti", alternates: { canonical: "/politika-privatnosti" } };

export default async function Page() {
  if (!trackingOn) notFound();
  const { contact } = await getContent();
  const reach = [contact.email, contact.phone].filter(Boolean).join(" ili ");
  const blocks: [string, string[]][] = [
    ["Koje podatke prikupljamo", [
      "Kad poručite, čuvamo ime i prezime, e-mail, telefon, adresu, napomenu i sadržaj porudžbine. Ako napravite nalog, čuvamo i podatke koje u njemu sačuvate.",
      "Plaćanje je pouzećem, pa na sajtu ne unosite podatke o kartici.",
    ]],
    ["Zašto ih koristimo", [
      "Da bismo obradili i isporučili porudžbinu, javili vam njen status, rešili zamenu ili povraćaj i ispunili zakonske obaveze.",
      "Podatke za dostavu dobija kurirska služba. Podatke ne prodajemo.",
    ]],
    ["Neophodni kolačići", [
      "U vašem pregledaču čuvamo sadržaj korpe i vaš izbor o kolačićima, a ako se prijavite, i kolačiće za prijavu. Bez njih sajt ne može da radi kako treba, pa za njih ne tražimo pristanak.",
    ]],
    ["Merenje poseta i oglasa, samo uz pristanak", [
      "Ako prihvatite, beležimo posećene stranice, proizvode, korpu, porudžbinu, IP adresu, vrstu pregledača i oglas sa kog dolazite. Za to koristimo kolačiće _ktv i _fbp (90 dana), _fbc (90 dana, ako dolazite sa Metinog oglasa) i Google Analytics kolačiće _ga (do 2 godine).",
      "Podatke o poseti i kupovini šaljemo kompanijama Meta i Google. Kompaniji Meta uz porudžbinu šaljemo i e-mail, telefon, ime, prezime, mesto, poštanski broj i državu u heširanom obliku. Ove kompanije podatke mogu da obrađuju i van Srbije.",
      "Podatke za povezivanje sa oglasima brišemo iz našeg alata posle 30 dana.",
      "Pristanak možete da povučete u svakom trenutku preko „Podešavanja kolačića” u dnu stranice. Tada prestajemo da šaljemo podatke, brišemo ove kolačiće i podatke za povezivanje iz našeg alata.",
    ]],
    ["Vaša prava", [
      `Možete da tražite uvid, ispravku ili brisanje svojih podataka, osim onih koje po zakonu moramo da čuvamo. Pišite nam na ${reach}. Imate pravo i na pritužbu Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti.`,
    ]],
  ];
  return (
    <div className="container-x max-w-[760px] py-12">
      <h1 className="h-display text-[40px]">Politika privatnosti</h1>
      <div className="mt-8 space-y-8">
        {blocks.map(([h, ps]) => (
          <section key={h}>
            <h2 className="font-serif text-[22px] font-semibold text-navy">{h}</h2>
            {ps.map((p) => <p key={p} className="mt-2 text-[15.5px]">{p}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}
