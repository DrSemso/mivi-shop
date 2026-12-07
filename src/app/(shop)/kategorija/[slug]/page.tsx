import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/catalog";
import { getCategoryBySlug } from "@/lib/data";
import { listingMeta } from "@/lib/seo";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const c = await getCategoryBySlug((await params).slug);
  if (!c) return {};
  return listingMeta(`/kategorija/${c.slug}`, `${c.name} za dečake`, await searchParams, c.description);
}

export default async function Page({ params, searchParams }: P) {
  const c = await getCategoryBySlug((await params).slug);
  if (!c) notFound();
  return <Catalog path={`/kategorija/${c.slug}`} sp={await searchParams} fixed={{ categoryId: c.id }} title={c.name} intro={c.description} />;
}
