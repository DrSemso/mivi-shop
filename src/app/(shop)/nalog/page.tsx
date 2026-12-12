import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { createSupabaseServer } from "@/lib/supabase/server";
import { LoginForm } from "@/components/login-form";
import { ProfileForm } from "@/components/profile-form";
import { date, money } from "@/lib/format";
import { ORDER_STATUS_LABEL, type Order } from "@/lib/types";

export const metadata: Metadata = { title: "Moj nalog", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) {
    return (
      <div className="container-x grid grid-cols-1 gap-12 py-14 md:grid-cols-2">
        <div>
          <p className="eyebrow">Moj nalog</p>
          <h1 className="h-display mt-3 text-[40px] leading-[1.08]">Vaše porudžbine na jednom mestu.</h1>
          <p className="mt-5 text-[16px] text-muted">Prijavite se e-mail adresom koju ste koristili pri poručivanju. Lozinka nije potrebna, kod stiže na e-mail.</p>
          <div className="mt-8 rounded-[12px] bg-surface p-6">
            <p className="font-semibold">Želite samo da poručite?</p>
            <p className="mt-1 text-muted">Možete poručiti i bez naloga.</p>
            <Link href="/proizvodi" className="mt-3 inline-block link">Pogledajte kolekciju</Link>
          </div>
        </div>
        <div className="h-fit rounded-[14px] border border-line bg-card p-7 sm:p-9">
          <h2 className="mb-6 font-serif text-[24px] font-semibold text-navy">Prijava</h2>
          <LoginForm demo={isDemo} />
        </div>
      </div>
    );
  }

  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Moj nalog</p>
          <h1 className="h-display mt-2 text-[40px]">Zdravo{session.profile?.full_name ? `, ${session.profile.full_name.split(" ")[0]}` : ""}</h1>
          <p className="mt-1 text-muted">{session.email}</p>
        </div>
        <div className="flex gap-3">
          {session.isAdmin && <Link href="/admin" className="btn btn-accent">Admin panel</Link>}
          <form action="/odjava" method="post"><button className="btn btn-outline">Odjava</button></form>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_360px]">
        <section className="min-w-0">
          <h2 className="font-serif text-[24px] font-semibold text-navy">Porudžbine</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-muted">Još nemate porudžbina. <Link href="/proizvodi" className="link">Pogledajte kolekciju</Link></p>
          ) : (
            <ul className="mt-5 space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="rounded-[12px] border border-line bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">Porudžbina #{o.number} <span className="font-normal text-muted">· {date(o.created_at)}</span></p>
                    <span className="rounded-full bg-surface px-3 py-1 text-[12.5px] font-semibold">{ORDER_STATUS_LABEL[o.status]}</span>
                  </div>
                  <ul className="mt-3 space-y-1 text-[14px] text-muted">
                    {o.order_items?.map((i) => (
                      <li key={i.id} className="flex justify-between gap-4"><span>{i.title}, vel. {i.size} × {i.quantity}</span><span className="tabular-nums">{money(Number(i.price) * i.quantity)}</span></li>
                    ))}
                  </ul>
                  <p className="mt-3 flex justify-between border-t border-line pt-3 text-[14.5px] font-semibold"><span>Ukupno (pouzećem)</span><span className="tabular-nums">{money(Number(o.total))}</span></p>
                  {o.status === "isporucena" && <Link href={`/recenzija/${o.id}`} className="mt-3 inline-flex text-[14px] font-semibold text-accent link">Ocenite kupljene artikle →</Link>}
                  {o.tracking_number && <p className="mt-2 text-[13.5px] text-muted">Broj pošiljke: {o.tracking_number}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="font-serif text-[24px] font-semibold text-navy">Podaci za dostavu</h2>
          <p className="mt-1 text-[14px] text-muted">Popunjavaju se sami pri sledećoj porudžbini.</p>
          <ProfileForm profile={session.profile} />
        </section>
      </div>
    </div>
  );
}
