import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { createSupabaseAdmin } from "@/lib/supabase/server";

// Za admin traku na sajtu: da li je prijavljen admin i šta može da uredi na ovoj stranici.
export const dynamic = "force-dynamic";

type Link = { label: string; href: string };

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path") || "/";
  const no = NextResponse.json({ admin: false }, { headers: { "Cache-Control": "no-store" } });
  if (!isDemo) {
    const s = await getSession().catch(() => null);
    if (!s?.isAdmin) return no;
  }

  const [, section, slug] = path.split("/");
  let edit: Link | null = null;
  let extra: Link | null = null;
  let newOrders = 0;
  const db = isDemo ? null : createSupabaseAdmin();

  if (section === "proizvod" && slug) {
    const id = db ? (await db.from("products").select("id").eq("slug", decodeURIComponent(slug)).maybeSingle()).data?.id : null;
    edit = { label: "Uredi proizvod", href: id ? `/admin/proizvodi/${id}` : "/admin/proizvodi" };
  } else if (section === "kategorija" && slug) {
    const id = db ? (await db.from("categories").select("id").eq("slug", decodeURIComponent(slug)).maybeSingle()).data?.id : null;
    edit = { label: "Uredi kategoriju", href: "/admin/kategorije" };
    if (id) extra = { label: "Raspored artikala", href: `/admin/kategorije/${id}` };
  } else if (section === "uzrast" || section === "prilika") {
    edit = { label: section === "uzrast" ? "Uredi uzrast" : "Uredi priliku", href: "/admin/uzrasti" };
  } else if (!section) {
    edit = { label: "Uredi početnu", href: "/admin/sadrzaj#pocetna" };
  } else if (section === "cesta-pitanja") {
    edit = { label: "Uredi pitanja", href: "/admin/sadrzaj#pitanja" };
  } else {
    edit = { label: "Uredi tekstove sajta", href: "/admin/sadrzaj" };
  }

  if (db) {
    const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("status", "nova");
    newOrders = count ?? 0;
  }
  return NextResponse.json({ admin: true, edit, extra, newOrders }, { headers: { "Cache-Control": "no-store" } });
}
