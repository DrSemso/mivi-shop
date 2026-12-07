-- Uzrasti i prilike u meniju se uređuju iz admina (ranije su bili u src/shop.config.ts).
-- Artikli ih i dalje čuvaju kao spisak slug-ova u products.age_groups / products.occasions.
create table if not exists public.menu_groups (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('uzrast', 'prilika')),
  slug text not null,
  label text not null,
  range text,          -- samo uzrast, npr. "8–14 godina"
  text text,           -- samo uzrast, kratak opis na početnoj
  sort int not null default 0,
  created_at timestamptz not null default now(),
  unique (kind, slug)
);

grant select on public.menu_groups to anon, authenticated;
grant insert, update, delete on public.menu_groups to authenticated;
grant all on public.menu_groups to service_role;
alter table public.menu_groups enable row level security;
create policy "menu read" on public.menu_groups for select using (true);
create policy "menu admin write" on public.menu_groups for insert with check ((select public.is_admin()));
create policy "menu admin update" on public.menu_groups for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "menu admin delete" on public.menu_groups for delete using ((select public.is_admin()));

insert into public.menu_groups (kind, slug, label, range, text, sort) values
  ('uzrast', 'bebe', 'Bebe', '0–24 meseca', 'Mekani bodi, zeke i kompleti za prve dane i mesece.', 1),
  ('uzrast', 'mali', 'Mali dečaci', '2–7 godina', 'Udobni komadi za vrtić, igru i prve školske dane.', 2),
  ('uzrast', 'veci', 'Veći dečaci', '8–14 godina', 'Odeća za školu, sport i vikend, u kojoj se osećaju svoje.', 3),
  ('prilika', 'skola', 'Škola', null, null, 1),
  ('prilika', 'svecano', 'Svečano', null, null, 2),
  ('prilika', 'proslava', 'Rođendan i proslava', null, null, 3),
  ('prilika', 'igra', 'Igra i sport', null, null, 4),
  ('prilika', 'pidzame', 'Pidžame', null, null, 5)
on conflict (kind, slug) do nothing;
