-- Tekstovi sajta koje vlasnik menja u adminu (Sadržaj sajta): traka, početna, prednosti, pitanja, kontakt, footer.
-- Jedan red po ključu; vrednost je JSON. Prazno = koristi se podrazumevano iz shop.config.ts.
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "site_content javno citanje" on public.site_content;
create policy "site_content javno citanje" on public.site_content for select using (true);
-- Upis samo preko servera (service role), nema politike za insert/update.
