"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { ProductImage } from "./product-image";

type Item = { kind: "img"; src: string } | { kind: "video"; src: string };

/** Slike + opcioni video. Video se ne učitava dok ga kupac ne izabere (preload="none"), pa ne usporava stranicu. */
export function Gallery({ images, title, video }: { images: string[]; title: string; video?: string | null }) {
  const items: Item[] = images.map((src) => ({ kind: "img", src }));
  if (video) items.splice(Math.min(1, items.length), 0, { kind: "video", src: video });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false); // video kreće sam tek kad ga kupac izabere
  const cur = items[i];

  const main = !cur ? (
    <ProductImage src={null} alt={title} priority />
  ) : cur.kind === "video" ? (
    <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-black">
      <video key={cur.src} src={cur.src} poster={images[0]} controls autoPlay={picked} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
    </div>
  ) : (
    <ProductImage src={cur.src} alt={title} priority={i === 0} />
  );

  if (items.length <= 1) return <div className="min-w-0">{main}</div>;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[76px_minmax(0,1fr)]">
      <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col">
        {items.map((it, n) => (
          <button key={it.kind + it.src} onClick={() => { setI(n); setPicked(true); }} aria-label={it.kind === "video" ? "Video" : `Slika ${n + 1}`} className={`relative w-[68px] shrink-0 rounded-[10px] ring-2 md:w-full ${n === i ? "ring-navy" : "ring-transparent"}`}>
            <ProductImage src={it.kind === "video" ? images[0] : it.src} alt="" />
            {it.kind === "video" && (
              <span className="absolute inset-0 grid place-items-center rounded-[10px] bg-black/30 text-white"><Play size={22} fill="currentColor" /></span>
            )}
          </button>
        ))}
      </div>
      <div className="order-1 min-w-0 md:order-2">{main}</div>
    </div>
  );
}
