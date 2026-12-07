"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { useCart } from "./cart";
import { money } from "@/lib/format";

export function AddedToCart() {
  const { lastAdded, dismissAdded, count } = useCart();
  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissAdded, 6000);
    return () => clearTimeout(t);
  }, [lastAdded, dismissAdded]);
  if (!lastAdded) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[420px] rounded-[12px] border border-line bg-card p-4 shadow-xl sm:inset-x-auto sm:right-5 sm:bottom-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-success text-paper"><Check size={14} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold">Dodato u korpu</p>
          <p className="truncate text-[13.5px] text-muted">{lastAdded.title}, {lastAdded.size} · {money(lastAdded.price)}</p>
        </div>
        <button onClick={dismissAdded} aria-label="Zatvori" className="text-muted hover:text-ink"><X size={18} /></button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={dismissAdded} className="btn btn-outline py-2.5">Nastavi kupovinu</button>
        <Link href="/korpa" onClick={dismissAdded} className="btn btn-dark py-2.5">Korpa ({count})</Link>
      </div>
    </div>
  );
}
