import { getGroups } from "@/lib/data";
import { HeaderClient } from "./header-client";
import { getContent } from "@/lib/content";

export async function Header() {
  const [{ ages }, c] = await Promise.all([getGroups(), getContent()]);
  return (
    <>
      <div className="bg-dark text-on-dark">
        <div className="container-x flex h-10 items-center justify-center gap-8 overflow-hidden text-[13.5px] font-medium tracking-wide">
          {c.announcements.map((a, i) => (
            <span key={a} className={i === 0 ? "" : "hidden md:inline"}>{a}</span>
          ))}
        </div>
      </div>
      <HeaderClient
        ages={ages.map((a) => ({ slug: a.slug, label: a.label, range: a.range }))}
      />
    </>
  );
}
