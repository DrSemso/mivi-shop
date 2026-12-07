import { adminGroups } from "@/lib/admin-data";
import { GroupManager } from "@/components/admin/group-manager";

export default async function Page() {
  const { ages, occasions } = await adminGroups();
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h1 className="h-display text-[32px]">Uzrasti i prilike</h1>
        <p className="max-w-[680px] text-[14.5px] text-muted">
          Uzrasti su glavni meni sajta (npr. Bebe, Mali dečaci). Prilike su prečice poput Škola ili Svečano. Ovde ih dodajete,
          preimenujete, ređate strelicama i brišete. Artiklu ih dodeljujete u formi proizvoda, pod „Gde se prikazuje“.
        </p>
      </div>
      <section className="space-y-3">
        <h2 className="font-serif text-[22px] font-semibold text-navy">Uzrasti</h2>
        <GroupManager kind="uzrast" groups={ages} />
      </section>
      <section className="space-y-3">
        <h2 className="font-serif text-[22px] font-semibold text-navy">Prilike</h2>
        <GroupManager kind="prilika" groups={occasions} />
      </section>
    </div>
  );
}
