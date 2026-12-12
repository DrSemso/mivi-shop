-- Recenzije proizvoda. Ostavlja ih samo kupac isporučene porudžbine (link iz emaila ili Moj nalog),
-- vidljive su tek kad ih admin objavi. Upis i izmene idu preko servera (service role).
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text,
  size text,
  status text not null default 'na_cekanju' check (status in ('na_cekanju', 'objavljena', 'sakrivena')),
  created_at timestamptz not null default now(),
  unique (order_id, product_id)
);
create index if not exists reviews_product_idx on public.reviews(product_id) where status = 'objavljena';
alter table public.reviews enable row level security;
drop policy if exists "objavljene recenzije javno" on public.reviews;
create policy "objavljene recenzije javno" on public.reviews for select using (status = 'objavljena');
grant select on public.reviews to anon, authenticated;
grant all on public.reviews to service_role;
