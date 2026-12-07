import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Korpa", robots: { index: false } };

export default function Page() {
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-[36px]">Korpa</h1>
      <div className="mt-8"><CartView /></div>
    </div>
  );
}
