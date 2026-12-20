import { getProducts } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { shop } from "@/shop.config";

// Feed proizvoda za Meta katalog (Commerce Manager → Data sources → Data feed, zakazano preuzimanje).
// id = id proizvoda, isto što Pixel šalje kao content_ids, pa se događaji spajaju sa artiklima iz kataloga.
export const revalidate = 3600;

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);
const price = (n: number) => `${Number(n).toFixed(2)} RSD`;

export async function GET() {
  const { items } = await getProducts({ limit: 1000 });
  const rows = items
    .filter((p) => p.images.length)
    .map((p) => {
      const stock = p.sizes.reduce((s, x) => s + Math.max(0, x.stock), 0);
      const sale = p.compare_at_price && Number(p.compare_at_price) > Number(p.price);
      const sizes = p.sizes.filter((s) => s.stock > 0).map((s) => s.label.replace(/\s+/g, " ").trim());
      const desc = (p.description?.trim() || `${p.title}, ${shop.name}: odeća za dečake.`).replace(/\s+/g, " ").slice(0, 5000);
      const tags = [
        `<g:id>${esc(p.id)}</g:id>`,
        `<g:title>${esc(p.title.slice(0, 200))}</g:title>`,
        `<g:description>${esc(desc)}</g:description>`,
        `<g:link>${esc(`${SITE_URL}/proizvod/${p.slug}`)}</g:link>`,
        `<g:image_link>${esc(abs(p.images[0]))}</g:image_link>`,
        ...p.images.slice(1, 10).map((i) => `<g:additional_image_link>${esc(abs(i))}</g:additional_image_link>`),
        `<g:availability>${stock > 0 ? "in stock" : "out of stock"}</g:availability>`,
        `<g:inventory>${stock}</g:inventory>`,
        `<g:condition>new</g:condition>`,
        sale ? `<g:price>${price(Number(p.compare_at_price))}</g:price><g:sale_price>${price(Number(p.price))}</g:sale_price>` : `<g:price>${price(Number(p.price))}</g:price>`,
        `<g:brand>${esc(shop.name)}</g:brand>`,
        `<g:google_product_category>182</g:google_product_category>`,
        p.category ? `<g:product_type>${esc(p.category.name)}</g:product_type>` : "",
        `<g:gender>male</g:gender>`,
        `<g:age_group>${p.age_groups.includes("9-24-meseca") && p.age_groups.length === 1 ? "infant" : "kids"}</g:age_group>`,
        p.color ? `<g:color>${esc(p.color)}</g:color>` : "",
        sizes.length ? `<g:size>${esc(sizes.join(", ").slice(0, 200))}</g:size>` : "",
        p.material ? `<g:material>${esc(p.material.slice(0, 200))}</g:material>` : "",
      ].filter(Boolean);
      return `<item>${tags.join("")}</item>`;
    });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${esc(shop.name)}</title><link>${SITE_URL}</link><description>${esc(shop.name)} katalog proizvoda</description>
${rows.join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600" } });
}
