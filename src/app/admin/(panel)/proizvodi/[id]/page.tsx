import Link from "next/link";
import { notFound } from "next/navigation";
import { adminCategories, adminChartTemplates, adminProduct } from "@/lib/admin-data";
import { ProductForm } from "@/components/admin/product-form";
import { deleteProduct } from "@/app/admin/actions";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories, copyFrom] = await Promise.all([adminProduct(id), adminCategories(), adminChartTemplates()]);
  if (!p) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/proizvodi" className="text-[13.5px] link">← Proizvodi</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="h-display text-[32px]">{p.title}</h1>
        <div className="flex gap-3 text-[14px]">
          <Link href={`/proizvod/${p.slug}`} className="link" target="_blank">Pogledaj u prodavnici</Link>
          <form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><button className="text-danger link">Ukloni proizvod</button></form>
        </div>
      </div>
      <ProductForm product={p} categories={categories} copyFrom={copyFrom} />
    </div>
  );
}
