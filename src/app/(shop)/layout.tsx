import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AddedToCart } from "@/components/added-to-cart";
import { JsonLd, siteJsonLd } from "@/lib/seo";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <Header />
      <main>{children}</main>
      <Footer />
      <AddedToCart />
    </>
  );
}
