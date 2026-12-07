import Link from "next/link";
import { getAllSizes, getCategories, getProducts, type ProductQuery, type ProductSort } from "@/lib/data";
import { ProductCard } from "./product-card";
import { SortSelect } from "./sort-select";
import { shop } from "@/shop.config";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const PER_PAGE = 24;

/**
 * Lista proizvoda sa filterima (uzrast, prilika, vrsta, veličina) i sortiranjem.
 * `fixed` zaključava filter koji je deo same stranice (npr. /uzrast/mali), pa se on ne prikazuje kao izbor.
 */
export async function Catalog({ path, sp, fixed = {}, title, intro }: {
  path: string;
  sp: SP;
  fixed?: Partial<Pick<ProductQuery, "age" | "occasion" | "categoryId" | "isNew" | "onSale" | "q">>;
  title: string;
  intro?: string | null;
}) {
  const [categories, sizes] = await Promise.all([getCategories(), getAllSizes()]);
  const age = fixed.age ?? one(sp.uzrast);
  const occasion = fixed.occasion ?? one(sp.prilika);
  const vrsta = one(sp.vrsta);
  const categoryId = fixed.categoryId ?? categories.find((c) => c.slug === vrsta)?.id;
  const size = one(sp.velicina);
  const sort = (one(sp.sort) || "preporuceno") as ProductSort;
  const page = Math.max(1, Number(one(sp.strana)) || 1);

  const { items, total } = await getProducts({
    ...fixed, age: age || undefined, occasion: occasion || undefined, categoryId, size: size || undefined, sort, page, limit: PER_PAGE,
  });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const current: Record<string, string> = {};
  for (const k of ["uzrast", "prilika", "vrsta", "velicina", "sort", "q"]) if (one(sp[k])) current[k] = one(sp[k]);
  const href = (patch: Record<string, string | null>) => {
    const next = { ...current, ...patch };
    delete next.strana;
    const qs = Object.entries(next).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v!)}`).join("&");
    return qs ? `${path}?${qs}` : path;
  };
  const pageHref = (n: number) => {
    const base = href({});
    return n === 1 ? base : `${base}${base.includes("?") ? "&" : "?"}strana=${n}`;
  };
  const active = Object.keys(current).some((k) => k !== "sort" && k !== "q");

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
      <p className="w-20 shrink-0 pt-1.5 text-[13px] font-semibold text-muted">{label}</p>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">{children}</div>
    </div>
  );
  const chip = (on: boolean) => `chip shrink-0 ${on ? "chip-on" : ""}`;

  return (
    <div className="container-x py-10">
      <h1 className="h-display text-[34px] sm:text-[42px]">{title}</h1>
      {intro && <p className="mt-2 max-w-[640px] text-[15.5px] text-muted">{intro}</p>}

      <div className="mt-8 space-y-3 border-y border-line py-5">
        {!fixed.age && (
          <Row label="Uzrast">
            <Link href={href({ uzrast: null })} className={chip(!age)}>Svi</Link>
            {shop.ageGroups.map((a) => <Link key={a.slug} href={href({ uzrast: a.slug })} className={chip(age === a.slug)}>{a.label}</Link>)}
          </Row>
        )}
        {!fixed.occasion && (
          <Row label="Prilika">
            <Link href={href({ prilika: null })} className={chip(!occasion)}>Sve</Link>
            {shop.occasions.map((o) => <Link key={o.slug} href={href({ prilika: o.slug })} className={chip(occasion === o.slug)}>{o.label}</Link>)}
          </Row>
        )}
        {!fixed.categoryId && (
          <Row label="Vrsta">
            <Link href={href({ vrsta: null })} className={chip(!vrsta)}>Sve</Link>
            {categories.map((c) => <Link key={c.slug} href={href({ vrsta: c.slug })} className={chip(vrsta === c.slug)}>{c.name}</Link>)}
          </Row>
        )}
        {sizes.length > 0 && (
          <Row label="Veličina">
            <Link href={href({ velicina: null })} className={chip(!size)}>Sve</Link>
            {sizes.map((s) => <Link key={s} href={href({ velicina: s })} className={chip(size === s)}>{s}</Link>)}
          </Row>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-[14px] text-muted">
          {total} {total % 10 === 1 && total % 100 !== 11 ? "proizvod" : "proizvoda"}
          {active && <> · <Link href={path} className="link">Poništi filtere</Link></>}
        </p>
        <SortSelect value={sort} />
      </div>

      {items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-[12px] bg-surface p-10 text-center">
          <p className="font-serif text-[22px] text-navy">Nema proizvoda za ovaj izbor.</p>
          <p className="mt-2 text-[14.5px] text-muted">Probajte drugu veličinu ili <Link href={path} className="link">poništite filtere</Link>.</p>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-12 flex items-center justify-center gap-5 text-[14.5px]" aria-label="Stranice">
          {page > 1 ? <Link href={pageHref(page - 1)} className="btn btn-outline py-2">Nazad</Link> : <span className="btn btn-outline pointer-events-none py-2 opacity-40">Nazad</span>}
          <span className="tabular-nums text-muted">{page}/{pages}</span>
          {page < pages ? <Link href={pageHref(page + 1)} className="btn btn-outline py-2">Dalje</Link> : <span className="btn btn-outline pointer-events-none py-2 opacity-40">Dalje</span>}
        </nav>
      )}
    </div>
  );
}
