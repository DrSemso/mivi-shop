"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-[14px]">
      <span className="hidden text-muted sm:inline">Redosled</span>
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(sp.toString());
          next.set("sort", e.target.value);
          next.delete("strana");
          router.push(`${pathname}?${next.toString()}`);
        }}
        className="rounded-[8px] border border-line bg-card px-3 py-2 text-[14px]"
      >
        <option value="preporuceno">Preporučeno</option>
        <option value="novo">Najnovije</option>
        <option value="popularno">Popularno</option>
        <option value="cena-rastuce">Cena: od niže</option>
        <option value="cena-opadajuce">Cena: od više</option>
      </select>
    </label>
  );
}
