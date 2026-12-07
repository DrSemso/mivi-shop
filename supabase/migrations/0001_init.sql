-- Mivi webshop: katalog odeće za dečake, veličine sa stanjem, tabela mera po proizvodu, narudžbe pouzećem.
-- Pokretanje: Supabase -> SQL editor -> nalepi ceo fajl -> Run.

create extension if not exists "pgcrypto";
create extension if not exists "unaccent" with schema extensions;

-- ---------- Katalog ----------
-- Vrste proizvoda (majice, duksevi, pantalone...). Uzrast i prilika su fiksni spiskovi u src/shop.config.ts.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  images text[] not null default '{}',
  category_id uuid references public.categories(id) on delete set null,
  age_groups text[] not null default '{}',   -- 'bebe' | 'mali' | 'veci'
  occasions text[] not null default '{}',    -- 'skola' | 'svecano' | 'proslava' | 'igra' | 'pidzame'
  color text,
  material text,
  care text,
  fit_note text,                             -- npr. "Uži kroj, uzmite veličinu više"
  -- Veličine i stanje: [{"label":"6 god / 116 cm","stock":3}, ...]
  sizes jsonb not null default '[]'::jsonb,
  -- Tabela mera samo za ovaj model: {"columns":["Veličina","Visina (cm)",...],"rows":[["116","110-116",...]]}
  size_chart jsonb,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  active boolean not null default true,
  search_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products(category_id);
create index on public.products using gin(age_groups);
create index on public.products using gin(occasions);

create or replace function public.products_search_text() returns trigger
language plpgsql set search_path = public, extensions as $$
begin
  new.search_text := unaccent(replace(lower(
    coalesce(new.title, '') || ' ' || coalesce(new.color, '') || ' ' || coalesce(new.material, '') || ' ' ||
    coalesce((select name from public.categories where id = new.category_id), '')), 'đ', 'dj'));
  new.updated_at := now();
  return new;
end $$;
create trigger products_search_text before insert or update on public.products
  for each row execute function public.products_search_text();

-- ---------- Kupci ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  address text,
  city text,
  postal_code text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- ---------- Narudžbe (pouzeće) ----------
create type public.order_status as enum ('nova', 'potvrdjena', 'poslata', 'isporucena', 'otkazana');
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number int not null unique default nextval('public.order_number_seq'),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  full_name text not null,
  phone text not null,
  address text not null,
  city text not null,
  postal_code text not null,
  note text,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null,
  total numeric(10,2) not null,
  status public.order_status not null default 'nova',
  tracking_number text,
  created_at timestamptz not null default now()
);
create index on public.orders(user_id);
create index on public.orders(lower(email));
create index on public.orders(created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  title text not null,
  size text not null,
  price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);
create index on public.order_items(order_id);
create index on public.order_items(product_id);

-- Menja stanje jedne veličine (delta < 0 skida, > 0 vraća); nikad ispod nule.
create or replace function public.adjust_size_stock(p_id uuid, p_size text, delta int) returns void
language sql security definer set search_path = public as $$
  update public.products
  set sizes = (
    select coalesce(jsonb_agg(
      case when s->>'label' = p_size
        then jsonb_set(s, '{stock}', to_jsonb(greatest(coalesce((s->>'stock')::int, 0) + delta, 0)))
        else s end), '[]'::jsonb)
    from jsonb_array_elements(sizes) s)
  where id = p_id
$$;
revoke execute on function public.adjust_size_stock(uuid, text, int) from public, anon, authenticated;

-- ---------- Data API pristup (RLS ispod određuje šta ko vidi) ----------
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant update on public.orders to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.adjust_size_stock(uuid, text, int) to service_role;

-- ---------- Pravila pristupa ----------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "catalog read" on public.categories for select using (true);
create policy "catalog read" on public.products for select using (active or (select public.is_admin()));
create policy "admin write" on public.categories for insert with check ((select public.is_admin()));
create policy "admin update" on public.categories for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete" on public.categories for delete using ((select public.is_admin()));
create policy "admin write" on public.products for insert with check ((select public.is_admin()));
create policy "admin update" on public.products for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete" on public.products for delete using ((select public.is_admin()));

create policy "own profile read" on public.profiles for select using (id = (select auth.uid()) or (select public.is_admin()));
create policy "own profile update" on public.profiles for update using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and is_admin = (select p.is_admin from public.profiles p where p.id = (select auth.uid())));

create policy "own orders" on public.orders for select using (
  user_id = (select auth.uid()) or lower(email) = lower(coalesce((select auth.jwt()) ->> 'email', '')) or (select public.is_admin()));
create policy "admin orders" on public.orders for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (
    o.user_id = (select auth.uid()) or lower(o.email) = lower(coalesce((select auth.jwt()) ->> 'email', '')) or (select public.is_admin()))));

-- ---------- Slike proizvoda ----------
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict (id) do nothing;

-- ---------- Početne vrste proizvoda ----------
insert into public.categories (name, slug, sort) values
  ('Majice', 'majice', 1), ('Košulje', 'kosulje', 2), ('Duksevi i džemperi', 'duksevi', 3),
  ('Pantalone i farmerke', 'pantalone', 4), ('Šorcevi', 'sorcevi', 5), ('Jakne', 'jakne', 6),
  ('Kompleti', 'kompleti', 7), ('Odela i prsluci', 'odela', 8), ('Pidžame', 'pidzame', 9), ('Bodi i zeke', 'bodi', 10);
