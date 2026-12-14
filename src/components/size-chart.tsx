import type { SizeChart } from "@/lib/types";

// Tabela mera za jedan model, kako ju je klijent uneo u adminu.
export function SizeChartTable({ chart, highlight }: { chart: SizeChart; highlight?: string | null }) {
  if (!chart?.columns?.length || !chart.rows?.length) return null;
  // Kolone bez ijedne upisane mere (npr. nogavica kod majice) se ne prikazuju.
  const keep = chart.columns.map((_, j) => j === 0 || chart.rows.some((r) => (r[j] ?? "").trim()));
  chart = { columns: chart.columns.filter((_, j) => keep[j]), rows: chart.rows.map((r) => r.filter((_, j) => keep[j])) };
  return (
    <div className="overflow-x-auto rounded-[10px] border border-line">
      <table className="w-full min-w-[420px] border-collapse text-left text-[14px]">
        <thead className="bg-surface">
          <tr>{chart.columns.map((c, i) => <th key={i} className="min-w-[84px] px-3.5 py-2.5 align-bottom font-semibold leading-snug">{c}</th>)}</tr>
        </thead>
        <tbody>
          {chart.rows.map((r, i) => (
            <tr key={i} className={`border-t border-line ${highlight && r[0] === highlight ? "bg-accent/10" : ""}`}>
              {chart.columns.map((_, j) => <td key={j} className={`whitespace-nowrap px-3.5 py-2.5 ${j === 0 ? "font-medium" : "tabular-nums"}`}>{r[j] ?? ""}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
