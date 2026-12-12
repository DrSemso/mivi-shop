import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/admin-data";
import { ContentForm } from "@/components/admin/content-form";

export default async function Page() {
  await requireAdmin();
  const content = await getContent();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="h-display text-[32px]">Sadržaj sajta</h1>
        <p className="mt-2 max-w-[680px] text-[14.5px] text-muted">
          Tekstovi koji se vide na sajtu: traka na vrhu, glavna slika na početnoj, prednosti, česta pitanja i kontakt. Izmene su na sajtu odmah posle čuvanja.
        </p>
      </div>
      <ContentForm content={content} />
    </div>
  );
}
