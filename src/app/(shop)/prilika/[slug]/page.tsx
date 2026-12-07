import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/catalog";
import { listingMeta } from "@/lib/seo";
import { getGroups } from "@/lib/data";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const find = async (slug: string) => (await getGroups()).occasions.find((o) => o.slug === slug);

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const o = await find((await params).slug);
  if (!o) return {};
  return listingMeta(`/prilika/${o.slug}`, `${o.label}: odeća za dečake`, await searchParams);
}

export default async function Page({ params, searchParams }: P) {
  const o = await find((await params).slug);
  if (!o) notFound();
  return <Catalog path={`/prilika/${o.slug}`} sp={await searchParams} fixed={{ occasion: o.slug }} title={o.label} />;
}
