import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { listingMeta } from "@/lib/seo";

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  return listingMeta("/akcija", "Akcija", await searchParams, "Odeća za dečake na popustu.");
}

export default async function Page({ searchParams }: P) {
  return <Catalog path="/akcija" sp={await searchParams} fixed={{ onSale: true }} title="Akcija" />;
}
