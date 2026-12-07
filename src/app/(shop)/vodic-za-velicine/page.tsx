import type { Metadata } from "next";
import { SizeChartTable } from "@/components/size-chart";

export const metadata: Metadata = { title: "Vodič za veličine", description: "Kako izmeriti dete i izabrati pravu veličinu dečje odeće.", alternates: { canonical: "/vodic-za-velicine" } };

const general = {
  columns: ["Veličina", "Uzrast", "Visina (cm)"],
  rows: [
    ["56", "0–1 mesec", "51–56"], ["62", "2–3 meseca", "57–62"], ["68", "4–6 meseci", "63–68"], ["74", "6–9 meseci", "69–74"],
    ["80", "9–12 meseci", "75–80"], ["86", "12–18 meseci", "81–86"], ["92", "2 godine", "87–92"], ["98", "3 godine", "93–98"],
    ["104", "4 godine", "99–104"], ["110", "5 godina", "105–110"], ["116", "6 godina", "111–116"], ["122", "7 godina", "117–122"],
    ["128", "8 godina", "123–128"], ["140", "9–10 godina", "129–140"], ["152", "11–12 godina", "141–152"], ["164", "13–14 godina", "153–164"],
  ],
};

export default function Page() {
  return (
    <div className="container-x max-w-[760px] py-12">
      <h1 className="h-display text-[40px]">Vodič za veličine</h1>
      <p className="mt-3 text-[15.5px] text-muted">Svaki model ima svoju tabelu mera na stranici proizvoda. Ova tabela je opšti orijentir.</p>
      <h2 className="mt-10 font-serif text-[22px] font-semibold text-navy">Kako izmeriti dete</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px]">
        <li><b>Visina:</b> bez obuće, uz zid, od pete do temena.</li>
        <li><b>Obim grudi:</b> metar oko najšireg dela grudi, ispod pazuha.</li>
        <li><b>Obim struka:</b> oko pupka, bez stezanja.</li>
      </ol>
      <p className="mt-4 rounded-[10px] bg-sand/35 p-4 text-[14.5px]">Ako je dete između dve veličine, uzmite veću. Deca brzo rastu.</p>
      <h2 className="mt-10 mb-4 font-serif text-[22px] font-semibold text-navy">Opšta tabela</h2>
      <SizeChartTable chart={general} />
    </div>
  );
}
