import Link from "next/link";
import { notFound } from "next/navigation";
import { adminCategoryWithProducts } from "@/lib/admin-data";
import { ProductOrder } from "@/components/admin/product-order";

type P = { params: Promise<{ id: string }> };

export default async function Page({ params }: P) {
  const data = await adminCategoryWithProducts((await params).id);
  if (!data) notFound();
  const { category, products } = data;
  return (
    <div className="space-y-6">
      <Link href="/admin/kategorije" className="text-[14px] link">← Kategorije</Link>
      <div>
        <h1 className="h-display text-[32px]">Raspored: {category.name}</h1>
        <p className="mt-2 max-w-[680px] text-[14.5px] text-muted">
          Prevucite artikle ili koristite strelice, pa kliknite „Sačuvaj raspored“. Ovim redom se artikli vide na stranici{" "}
          <Link href={`/kategorija/${category.slug}`} target="_blank" className="link">{category.name}</Link> (redosled „Preporučeno“).
          Novi artikli se dodaju na početak.
        </p>
      </div>
      {products.length ? (
        <ProductOrder categoryId={category.id} products={products.map((p) => ({ id: p.id, title: p.title, image: p.images[0] ?? null, active: p.active }))} />
      ) : (
        <p className="rounded-[12px] border border-line bg-paper p-6 text-center text-muted">
          U ovoj kategoriji još nema artikala. Kategorija se bira u formi proizvoda.
        </p>
      )}
    </div>
  );
}
