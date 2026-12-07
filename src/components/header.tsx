import { getCategories, getGroups } from "@/lib/data";
import { HeaderClient } from "./header-client";
import { shop } from "@/shop.config";

export async function Header() {
  const [categories, { ages, occasions }] = await Promise.all([getCategories(), getGroups()]);
  return (
    <>
      <div className="bg-dark text-on-dark">
        <div className="container-x flex h-9 items-center justify-center gap-8 overflow-hidden text-[12.5px] tracking-wide">
          {shop.announcements.map((a, i) => (
            <span key={a} className={i === 0 ? "" : "hidden md:inline"}>{a}</span>
          ))}
        </div>
      </div>
      <HeaderClient
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        ages={ages.map((a) => ({ slug: a.slug, label: a.label, range: a.range }))}
        occasions={occasions.map((o) => ({ slug: o.slug, label: o.label }))}
      />
    </>
  );
}
