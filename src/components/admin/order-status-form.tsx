"use client";

import { useActionState } from "react";
import { updateOrder } from "@/app/admin/actions";
import { ORDER_STATUS_LABEL, type Order } from "@/lib/types";

export function OrderStatusForm({ order }: { order: Order }) {
  const [state, action, pending] = useActionState(updateOrder, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={order.id} />
      <div>
        <label htmlFor="os-status" className="label">Status</label>
        <select id="os-status" name="status" defaultValue={order.status} className="input">
          {Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="os-track" className="label">Broj pošiljke</label>
        <input id="os-track" name="tracking_number" defaultValue={order.tracking_number ?? ""} className="input" />
      </div>
      <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="notify" defaultChecked /> Pošalji kupcu e-mail o promeni</label>
      <button disabled={pending} className="btn btn-dark w-full">{pending ? "Čuvam…" : "Sačuvaj"}</button>
      {state && <p className={`text-[14px] ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</p>}
      <p className="text-[12.5px] text-muted">Otkazana porudžbina vraća komade na stanje.</p>
    </form>
  );
}
