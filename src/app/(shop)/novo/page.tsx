import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { listingMeta } from "@/lib/seo";

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  return listingMeta("/novo", "Novo", await searchParams, "Najnoviji modeli odeće za dečake.");
}

export default async function Page({ searchParams }: P) {
  return <Catalog path="/novo" sp={await searchParams} fixed={{ isNew: true }} title="Novo" />;
}
