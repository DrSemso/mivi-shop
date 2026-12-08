import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { listingMeta } from "@/lib/seo";

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: P): Promise<Metadata> {
  return listingMeta("/proizvodi", "Sva odeća za dečake", await searchParams, "Majice, košulje, duksevi, pantalone, jakne i pidžame za dečake od 9 meseci do 6 godina.");
}

export default async function Page({ searchParams }: P) {
  return <Catalog path="/proizvodi" sp={await searchParams} fixed={{}} title="Sva odeća za dečake" />;
}
