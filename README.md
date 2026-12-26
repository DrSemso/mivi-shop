# Mivi, odeća za dečake

Webshop: Next.js 15 (App Router) + Supabase (baza, prijava kodom, slike) + Vercel. Plaćanje isključivo pouzećem, cene u dinarima, dostava u Srbiji (besplatna preko 5.990 din).

Bez Supabase ključeva sajt radi u **demo režimu** sa primerom kataloga (`src/lib/demo-catalog.ts`).

## Šta sajt ima
| Deo | Gde |
|---|---|
| Početna: hero, kupovina po uzrastu, prilike, najprodavanije, prednosti, novo | `src/app/(shop)/page.tsx` |
| Meni po uzrastu (Bebe, Mali dečaci, Veći dečaci) i prilici (Škola, Svečano...) | `src/components/header-client.tsx` |
| Lista sa filterima: uzrast, prilika, vrsta, veličina, sortiranje | `src/components/catalog.tsx` |
| Proizvod: veličine kao dugmad sa stanjem, tabela mera tog modela, savet za veličinu | `src/app/(shop)/proizvod/[slug]` |
| Korpa sa trakom do besplatne dostave, porudžbina pouzećem bez naloga | `korpa`, `narudzba` |
| Moj nalog: prijava kodom, porudžbine, adresa | `src/app/(shop)/nalog` |
| Admin `/admin`: porudžbine (status + e-mail kupcu), proizvodi sa slikama, **veličine + stanje + tabela mera po proizvodu**, vrste proizvoda | `src/app/admin` |

Naziv, kontakt, dostava, uzrasti, prilike, tekstovi i pitanja su u **`src/shop.config.ts`**, boje u `src/app/theme.css`.

## Podešavanje
1. Supabase: SQL editor -> nalepi `supabase/migrations/0001_init.sql` -> Run. Authentication -> Emails: SMTP (Resend) i u šablon „Magic Link” i „Confirm signup” ubaciti `{{ .Token }}` (prijava kodom). URL Configuration -> Site URL = adresa sajta.
2. Env varijable iz `.env.example` (lokalno `.env.local`, na Vercelu u Settings -> Environment Variables).
3. `ADMIN_EMAILS` = e-mail(ovi) vlasnika, oni ulaze na `/admin` kodom sa e-maila.

```bash
npm install
npm run dev
```

## Produkcija
- Supabase projekat: `kywmzlqiigponyovjsra` (eu-north-1)
- Vercel projekat: `mivi-shop` (tim fatih-1fa6), funkcije u `arn1`
- `SUPABASE_SERVICE_ROLE_KEY` se unosi ručno u Vercel (Settings → Environment Variables), nikad u kod.

## Merenje oglasa
Podrazumevano rade Meta Pixel, Conversions API (`src/lib/meta-capi.ts`) i GA4, bez pitanja za kolačiće.

Kad se podese `NEXT_PUBLIC_PRACENJE_URL`, `NEXT_PUBLIC_PRACENJE_KEY` i `PRACENJE_TAJNI_KLJUC` (tajni ključ, samo na serveru), prelazi se na alat za praćenje konverzija:
- pojavljuju se traka za kolačiće i politika privatnosti; piksel, GA4 i alat rade tek posle pristanka
- događaje i kupovine Meti šalje alat umesto `/api/meta` i `meta-capi.ts`, sa istim ID-jem kao piksel, pa ih Meta broji jednom
- greška u merenju ne utiče na kupovinu

Povratak na staro: obrisati te tri promenljive i ponovo objaviti sajt.
