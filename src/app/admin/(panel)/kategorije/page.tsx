import { adminCategories } from "@/lib/admin-data";
import { CategoryManager } from "@/components/admin/category-manager";

export default async function Page() {
  const categories = await adminCategories();
  return (
    <div className="space-y-6">
      <h1 className="h-display text-[32px]">Kategorije</h1>
      <p className="max-w-[680px] text-[14.5px] text-muted">
        Kategorije se prikazuju u meniju i filterima, ovim redosledom. Strelicama menjate redosled, a u „Raspored artikala“ birate kojim redom
        se artikli vide na stranici kategorije. Uzraste i prilike menjate u „Uzrasti i prilike“.
      </p>
      <CategoryManager categories={categories} />
    </div>
  );
}
