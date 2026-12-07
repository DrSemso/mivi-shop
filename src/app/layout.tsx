import type { Metadata, Viewport } from "next";
import "./globals.css";
import { bodyFont, headFont } from "./fonts";
import { CartProvider } from "@/components/cart";
import { shop } from "@/shop.config";
import { SITE_URL } from "@/lib/env";
import { themeScript } from "@/lib/theme-script";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${shop.name} | ${shop.tagline}`, template: `%s | ${shop.name}` },
  description: shop.description,
  openGraph: { siteName: shop.name, locale: "sr_RS", type: "website" },
};
export const viewport: Viewport = { themeColor: "#f6f1e9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" className={`${headFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-paper text-ink">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
