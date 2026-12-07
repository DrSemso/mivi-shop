import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "@/components/catalog";
import { listingMeta } from "@/lib/seo";
import { getGroups } from "@/lib/data";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const find = async (slug: string) => (await getGroups()).ages.find((a) => a.slug === slug);

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const a = await find((await params).slug);
  if (!a) return {};
  return listingMeta(`/uzrast/${a.slug}`, a.range ? `${a.label} (${a.range})` : a.label, await searchParams, `${a.text ?? ""} Odeća za dečake, plaćanje pouzećem.`.trim());
}

export default async function Page({ params, searchParams }: P) {
  const a = await find((await params).slug);
  if (!a) notFound();
  return <Catalog path={`/uzrast/${a.slug}`} sp={await searchParams} fixed={{ age: a.slug }} title={a.label} intro={[a.range, a.text].filter(Boolean).join(". ") || null} />;
}
