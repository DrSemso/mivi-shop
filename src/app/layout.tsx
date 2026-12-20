import type { Metadata, Viewport } from "next";
import "./globals.css";
import { bodyFont, headFont } from "./fonts";
import { CartProvider } from "@/components/cart";
import { shop } from "@/shop.config";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${shop.name} | ${shop.tagline}`, template: `%s | ${shop.name}` },
  description: shop.description,
  openGraph: { siteName: shop.name, locale: "sr_RS", type: "website" },
  // Potvrda domena za Meta Business (Pixel / Conversions API).
  other: { "facebook-domain-verification": "0en5kekt5gdwner415703fbauqd70z" },
};
export const viewport: Viewport = { themeColor: "#f6f1e9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" className={`${headFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-screen bg-paper text-ink">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
