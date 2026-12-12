"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Baby, FileText, LayoutDashboard, Package, ShoppingBag, Star, Tags } from "lucide-react";
import { Logo } from "../logo";

const items = [
  { href: "/admin", label: "Pregled", icon: LayoutDashboard },
  { href: "/admin/narudzbe", label: "Porudžbine", icon: ShoppingBag },
  { href: "/admin/proizvodi", label: "Proizvodi", icon: Package },
  { href: "/admin/kategorije", label: "Kategorije", icon: Tags },
  { href: "/admin/uzrasti", label: "Uzrasti i prilike", icon: Baby },
  { href: "/admin/recenzije", label: "Recenzije", icon: Star },
  { href: "/admin/sadrzaj", label: "Sadržaj sajta", icon: FileText },
];

export function AdminNav({ email }: { email: string }) {
  const path = usePathname();
  return (
    <aside className="border-b border-line bg-paper lg:min-h-screen lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-6">
        <Link href="/admin"><Logo className="h-6 w-auto" /></Link>
        <p className="hidden text-[12px] text-muted lg:mt-1 lg:block">Admin panel</p>
        <div className="flex gap-4 text-[13px] text-muted lg:hidden">
          <Link href="/" className="link">Prodavnica</Link>
          <form action="/odjava" method="post"><button className="link">Odjava</button></form>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
        {items.map(({ href, label, icon: Icon }) => {
          const on = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex shrink-0 items-center gap-2.5 rounded-[8px] px-3 py-2 text-[14px] ${on ? "bg-navy text-on-btn" : "hover:bg-surface"}`}>
              <Icon size={17} /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden px-6 pt-6 text-[12.5px] text-muted lg:block">
        <p className="truncate">{email}</p>
        <div className="mt-3 flex gap-3">
          <Link href="/" className="link">Prodavnica</Link>
          <form action="/odjava" method="post"><button className="link">Odjava</button></form>
        </div>
      </div>
    </aside>
  );
}
