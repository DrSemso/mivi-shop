import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="h-display text-[40px]">Stranica ne postoji.</h1>
      <p className="mt-3 text-muted">Možda je proizvod rasprodat ili je link promenjen.</p>
      <Link href="/proizvodi" className="btn btn-accent mt-8">Pogledajte kolekciju</Link>
    </div>
  );
}
