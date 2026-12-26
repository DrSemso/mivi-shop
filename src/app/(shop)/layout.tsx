import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AddedToCart } from "@/components/added-to-cart";
import { JsonLd, siteJsonLd } from "@/lib/seo";
import { getContent } from "@/lib/content";
import { AdminBar } from "@/components/admin-bar";
import { isDemo } from "@/lib/env";
import { MetaPixel } from "@/components/meta-pixel";
import { CookieConsent } from "@/components/cookie-consent";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { contact } = await getContent();
  return (
    <>
      <JsonLd data={siteJsonLd(contact)} />
      <AdminBar demo={isDemo} />
      <Header />
      <main>{children}</main>
      <Footer />
      <AddedToCart />
      <MetaPixel />
      <CookieConsent />
    </>
  );
}
