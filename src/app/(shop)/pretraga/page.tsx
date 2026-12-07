import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export const metadata: Metadata = { title: "Pretraga", robots: { index: false } };

export default async function Page({ searchParams }: P) {
  const sp = await searchParams;
  const q = String(Array.isArray(sp.q) ? sp.q[0] : sp.q ?? "").trim();
  return <Catalog path="/pretraga" sp={sp} fixed={{ q: q || undefined }} title={q ? `Rezultati za „${q}”` : "Pretraga"} />;
}
