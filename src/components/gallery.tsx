"use client";

import { useState } from "react";
import { ProductImage } from "./product-image";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  if (images.length <= 1) return <ProductImage src={images[0]} alt={title} priority />;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[76px_1fr]">
      <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col">
        {images.map((src, n) => (
          <button key={src} onClick={() => setI(n)} aria-label={`Slika ${n + 1}`} className={`w-[68px] shrink-0 rounded-[10px] ring-2 md:w-full ${n === i ? "ring-navy" : "ring-transparent"}`}>
            <ProductImage src={src} alt="" />
          </button>
        ))}
      </div>
      <div className="order-1 md:order-2"><ProductImage src={images[i]} alt={title} priority /></div>
    </div>
  );
}
