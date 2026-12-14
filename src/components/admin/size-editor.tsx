"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import type { SizeChart, SizeOption } from "@/lib/types";

type Template = { name: string; columns: string[]; rows: string[][] };

// Standardno zaglavlje tabele mera za sve proizvode (Mivi, dogovor 14. dec): uvek isti nazivi i redosled.
// Kolona koja ostane prazna (npr. nogavica kod majice) se kupcu ne prikazuje.
export const STANDARD_COLUMNS = [
  "Veličina",
  "Dužina gornjeg dela (cm)",
  "Poluobim grudi (cm)",
  "Dužina rukava (cm)",
  "Dužina donjeg dela (cm)",
  "Unutrašnja nogavica (cm)",
  "Struk - poluobim (cm)",
];

// Gotove veličine; vlasnik posle upiše mere svog modela.
const TEMPLATES: Template[] = [
  { name: "9 meseci – 3 godine", columns: STANDARD_COLUMNS, rows: [["9-12 / 80"], ["12-18 / 86"], ["18-24 / 92"], ["24-36 / 98"]] },
  { name: "2–6 godina", columns: STANDARD_COLUMNS, rows: [["2 god / 92"], ["3 god / 98"], ["4 god / 104"], ["5 god / 110"], ["6 god / 116"]] },
  { name: "Jedna veličina", columns: STANDARD_COLUMNS, rows: [["Univerzalna"]] },
];

type Row = { cells: string[]; stock: string };

/** Stara tabela sa 7 kolona (ručno kucani nazivi) dobija standardne nazive; ostalo ostaje kako jeste. */
function normalize(t: { columns: string[]; rows: string[][] }) {
  if (t.columns.length === STANDARD_COLUMNS.length) return { columns: STANDARD_COLUMNS, rows: t.rows };
  if (t.columns.length === 1) return { columns: STANDARD_COLUMNS, rows: t.rows.map((r) => [r[0] ?? ""]) };
  return t;
}
const isStandard = (c: string) => STANDARD_COLUMNS.includes(c);

/**
 * Jedna tabela za veličine, stanje i mere: prva kolona je oznaka veličine (kupac je bira dugmetom),
 * kolona "Na stanju" se ne prikazuje kupcu, a ostale kolone su tabela mera tog modela.
 */
export function SizeEditor({ sizes, chart, copyFrom }: {
  sizes: SizeOption[];
  chart: SizeChart | null;
  copyFrom: { id: string; title: string; size_chart: SizeChart | null; sizes: SizeOption[] }[];
}) {
  const initial = useMemo(() => {
    if (chart?.columns?.length) {
      const c = normalize(chart);
      const rows = c.rows.map((r) => ({ cells: c.columns.map((_, i) => r[i] ?? ""), stock: String(sizes.find((s) => s.label === r[0])?.stock ?? 0) }));
      // Veličine koje postoje bez reda u tabeli mera (ne bi trebalo, ali da se ne izgube).
      sizes.filter((s) => !c.rows.some((r) => r[0] === s.label)).forEach((s) => rows.push({ cells: c.columns.map((_, i) => (i === 0 ? s.label : "")), stock: String(s.stock) }));
      return { columns: c.columns, rows };
    }
    if (sizes.length) return { columns: STANDARD_COLUMNS, rows: sizes.map((s) => ({ cells: STANDARD_COLUMNS.map((_, i) => (i === 0 ? s.label : "")), stock: String(s.stock) })) };
    return { columns: TEMPLATES[0].columns, rows: TEMPLATES[0].rows.map((r) => ({ cells: TEMPLATES[0].columns.map((_, i) => r[i] ?? ""), stock: "0" })) };
  }, [chart, sizes]);

  const [columns, setColumns] = useState<string[]>(initial.columns);
  const [rows, setRows] = useState<Row[]>(initial.rows);

  function load(src: { columns: string[]; rows: string[][] }, stock?: SizeOption[]) {
    const t = normalize(src);
    if (rows.some((r) => r.cells.slice(1).some((c) => c.trim())) && !confirm("Zameniti trenutnu tabelu?")) return;
    setColumns(t.columns);
    setRows(t.rows.map((r) => ({ cells: t.columns.map((_, i) => r[i] ?? ""), stock: String(stock?.find((s) => s.label === r[0])?.stock ?? 0) })));
  }

  const setCell = (ri: number, ci: number, v: string) => setRows((rs) => rs.map((r, i) => (i === ri ? { ...r, cells: r.cells.map((c, j) => (j === ci ? v : c)) } : r)));
  const setStock = (ri: number, v: string) => setRows((rs) => rs.map((r, i) => (i === ri ? { ...r, stock: v.replace(/\D/g, "") } : r)));
  const addRow = () => setRows((rs) => [...rs, { cells: columns.map(() => ""), stock: "0" }]);
  const delRow = (ri: number) => setRows((rs) => rs.filter((_, i) => i !== ri));
  const addCol = () => { setColumns((cs) => [...cs, "Nova mera (cm)"]); setRows((rs) => rs.map((r) => ({ ...r, cells: [...r.cells, ""] }))); };
  const delCol = (ci: number) => { setColumns((cs) => cs.filter((_, i) => i !== ci)); setRows((rs) => rs.map((r) => ({ ...r, cells: r.cells.filter((_, i) => i !== ci) }))); };

  const sizesJson = JSON.stringify(rows.filter((r) => r.cells[0]?.trim()).map((r) => ({ label: r.cells[0].trim(), stock: Number(r.stock) || 0 })));
  const hasMeasures = columns.length > 1 && rows.some((r) => r.cells.slice(1).some((c) => c.trim()));
  const chartJson = hasMeasures ? JSON.stringify({ columns, rows: rows.filter((r) => r.cells[0]?.trim()).map((r) => r.cells) }) : "";
  const stockHead = <th key="stock" className="w-[96px] bg-accent/10 p-1.5 text-left align-bottom"><span className="block px-2 py-1.5 font-semibold">Na stanju</span></th>;
  const stockCell = (r: Row, ri: number) => (
    <td key="stock" className="bg-accent/5 p-1.5">
      <input value={r.stock} onChange={(e) => setStock(ri, e.target.value)} inputMode="numeric" className="input w-[80px] px-2 py-1.5 text-[14px] tabular-nums" aria-label={`Na stanju, red ${ri + 1}`} />
    </td>
  );
  const total = rows.reduce((s, r) => s + (Number(r.stock) || 0), 0);

  return (
    <div className="space-y-4">
      <input type="hidden" name="sizes" value={sizesJson} />
      <input type="hidden" name="size_chart" value={chartJson} />

      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <span className="text-muted">Počni od:</span>
        {TEMPLATES.map((t) => (
          <button key={t.name} type="button" onClick={() => load(t)} className="rounded-full border border-line bg-card px-3 py-1 hover:border-ink">{t.name}</button>
        ))}
        {copyFrom.length > 0 && (
          <select
            value=""
            onChange={(e) => {
              const p = copyFrom.find((x) => x.id === e.target.value);
              if (p?.size_chart) load(p.size_chart, p.sizes);
            }}
            className="rounded-full border border-line bg-card px-3 py-1"
            aria-label="Kopiraj tabelu iz drugog proizvoda"
          >
            <option value="">Kopiraj iz proizvoda…</option>
            {copyFrom.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        )}
      </div>

      <div className="overflow-x-auto rounded-[10px] border border-line">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <thead className="bg-surface">
            <tr>
              {columns.map((c, ci) => [ci === 1 ? stockHead : null, (
                <th key={`c${ci}`} className="p-1.5 text-left align-bottom">
                  <div className="flex items-center gap-1">
                    {isStandard(c) ? (
                      <span className="block min-w-[90px] px-2 py-1.5 font-semibold leading-snug">{c}</span>
                    ) : (
                      <input
                        value={c}
                        onChange={(e) => setColumns((cs) => cs.map((x, i) => (i === ci ? e.target.value : x)))}
                        className="w-full min-w-[90px] rounded-[6px] border border-transparent bg-transparent px-2 py-1.5 font-semibold hover:border-line focus:border-ink focus:bg-card"
                        aria-label={`Naziv kolone ${ci + 1}`}
                      />
                    )}
                    {ci > 0 && !isStandard(c) && <button type="button" onClick={() => delCol(ci)} aria-label="Ukloni kolonu" className="p-1 text-muted hover:text-danger"><X size={14} /></button>}
                  </div>
                </th>
              )])}
              {columns.length === 1 && stockHead}
              <th className="w-10 p-1.5">
                <button type="button" onClick={addCol} title="Dodaj kolonu (meru)" className="grid h-7 w-7 place-items-center rounded-full border border-line hover:border-ink"><Plus size={14} /></button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-t border-line">
                {columns.map((_, ci) => [ci === 1 ? stockCell(r, ri) : null, (
                  <td key={`c${ci}`} className="p-1.5">
                    <input
                      value={r.cells[ci] ?? ""}
                      onChange={(e) => setCell(ri, ci, e.target.value)}
                      placeholder={ci === 0 ? "npr. 6 god / 116" : ""}
                      className={`input px-2 py-1.5 text-[14px] ${ci === 0 ? "min-w-[120px] font-medium" : "min-w-[80px]"}`}
                      aria-label={`${columns[ci]}, red ${ri + 1}`}
                    />
                  </td>
                )])}
                {columns.length === 1 && stockCell(r, ri)}
                <td className="p-1.5 text-center">
                  <button type="button" onClick={() => delRow(ri)} aria-label="Ukloni veličinu" className="p-1 text-muted hover:text-danger"><X size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={addRow} className="inline-flex items-center gap-1.5 text-[14px] link"><Plus size={15} /> Dodaj veličinu</button>
        <p className="text-[13px] text-muted">Ukupno na stanju: <b className="text-ink">{total} kom.</b></p>
      </div>
      <p className="text-[13px] text-muted">
        Prva kolona je veličina koju kupac bira. „Na stanju” vidite samo vi. Ostale kolone su mere ovog modela i prikazuju se kupcu kao tabela mera.
        Nazivi mera su uvek isti. Ako neka mera ne postoji za ovaj artikal (npr. nogavica kod majice), ostavite je praznu: kupac je neće videti. Sa + možete dodati posebnu meru.
      </p>
    </div>
  );
}
