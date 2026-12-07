import Link from "next/link";
import { adminCategories, adminChartTemplates, adminGroups } from "@/lib/admin-data";
import { ProductForm } from "@/components/admin/product-form";

export default async function Page() {
  const [categories, copyFrom, { ages, occasions }] = await Promise.all([adminCategories(), adminChartTemplates(), adminGroups()]);
  return (
    <div className="space-y-6">
      <Link href="/admin/proizvodi" className="text-[13.5px] link">← Proizvodi</Link>
      <h1 className="h-display text-[32px]">Novi proizvod</h1>
      <ProductForm categories={categories} ages={ages} occasions={occasions} copyFrom={copyFrom} />
    </div>
  );
}
