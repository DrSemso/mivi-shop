import { shop } from "@/shop.config";
import { money } from "@/lib/format";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const left = shop.shipping.freeFrom - subtotal;
  const pct = Math.min(100, (subtotal / shop.shipping.freeFrom) * 100);
  return (
    <div className="rounded-[10px] bg-surface p-4">
      <p className="text-[14px]">
        {left > 0 ? <>Još <b>{money(left)}</b> do besplatne dostave.</> : <b>Imate besplatnu dostavu.</b>}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-olive transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
