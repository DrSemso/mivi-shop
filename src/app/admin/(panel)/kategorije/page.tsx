import { adminCategories } from "@/lib/admin-data";
import { CategoryManager } from "@/components/admin/category-manager";

export default async function Page() {
  const categories = await adminCategories();
  return (
    <div className="space-y-6">
      <h1 className="h-display text-[32px]">Vrste proizvoda</h1>
      <p className="max-w-[640px] text-[14.5px] text-muted">Vrste se prikazuju u meniju i filterima. Broj desno od naziva je redosled. Uzrasti i prilike su stalni (podešavaju se u kodu).</p>
      <CategoryManager categories={categories} />
    </div>
  );
}
