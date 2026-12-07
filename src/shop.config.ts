// Sve što je specifično za radnju: naziv, kontakt, dostava, meni, tekstovi na početnoj, pitanja.
// Boje su u src/app/theme.css, fontovi u src/app/fonts.ts.

export const shop = {
  name: "Mivi",
  tagline: "Odeća za dečake",
  description:
    "Mivi je online prodavnica odeće za dečake od rođenja do 14 godina: majice, duksevi, pantalone, jakne, svečana odeća i pidžame. Plaćanje pouzećem, besplatna dostava preko 5.990 din.",
  locale: "sr-RS",
  contact: {
    // Kontakt email klijenta stiže naknadno; dok je prazan, sajt prikazuje samo telefon.
    email: "" as string,
    phone: "+381 66 418486" as string,
    whatsapp: "38166418486" as string, // samo cifre, za wa.me link
    instagram: "" as string,
  },
  shipping: {
    price: 450, // TODO: potvrditi cenu kurirske dostave
    freeFrom: 5990,
    deliveryTime: "2 do 4 radna dana",
    courier: "kurirska služba",
    exchangeDays: 14,
  },
  announcements: [
    "Besplatna dostava preko 5.990 din",
    "Plaćanje pouzećem, kad paket stigne",
    "Zamena veličine u roku od 14 dana",
  ],
  // Podrazumevani uzrasti i prilike: koriste se samo u demo režimu i kao početni unos u bazi.
  // Na živom sajtu se uređuju u adminu (Uzrasti i prilike), tabela menu_groups.
  // Uzrasti (glavni meni). slug ide u URL: /uzrast/mali
  ageGroups: [
    { slug: "bebe", label: "Bebe", range: "0–24 meseca", text: "Mekani bodi, zeke i kompleti za prve dane i mesece." },
    { slug: "mali", label: "Mali dečaci", range: "2–7 godina", text: "Udobni komadi za vrtić, igru i prve školske dane." },
    { slug: "veci", label: "Veći dečaci", range: "8–14 godina", text: "Odeća za školu, sport i vikend, u kojoj se osećaju svoje." },
  ],
  // Prilike. slug ide u URL: /prilika/skola
  occasions: [
    { slug: "skola", label: "Škola" },
    { slug: "svecano", label: "Svečano" },
    { slug: "proslava", label: "Rođendan i proslava" },
    { slug: "igra", label: "Igra i sport" },
    { slug: "pidzame", label: "Pidžame" },
  ],
  hero: {
    eyebrow: "Nova kolekcija",
    title: "Za male avanture i velike dane.",
    text: "Udobna, kvalitetna odeća za dečake od rođenja do 14 godina. Platite pouzećem kad paket stigne.",
    primary: { label: "Pogledajte kolekciju", href: "/proizvodi" },
    secondary: { label: "Svečana odeća", href: "/prilika/svecano" },
    image: "/hero/hero-jesen.webp",
    imageAlt: "Dečak u pletenom džemperu šeta livadom sa drvenim brodićem",
  },
  advantages: [
    { title: "Plaćanje pouzećem", text: "Plaćate kuriru kad paket stigne na vašu adresu." },
    { title: "Besplatna dostava", text: "Za sve porudžbine preko 5.990 din, širom Srbije." },
    { title: "Laka zamena veličine", text: "Ako veličina ne odgovara, menjamo je u roku od 14 dana." },
    { title: "Mere za svaki model", text: "Uz svaki proizvod tabela mera u centimetrima, da ne pogađate." },
  ],
  faq: [
    { q: "Kako da izaberem veličinu?", a: "Na stranici svakog proizvoda je tabela mera tog modela u centimetrima. Izmerite visinu deteta i uporedite. Ako je između dve veličine, uzmite veću." },
    { q: "Kako se plaća?", a: "Isključivo pouzećem: iznos plaćate kuriru kad vam paket stigne." },
    { q: "Koliko košta dostava?", a: "Dostava je besplatna za porudžbine preko 5.990 din. Ispod tog iznosa dostava košta 450 din." },
    { q: "Koliko traje dostava?", a: "Obično 2 do 4 radna dana od potvrde porudžbine." },
    { q: "Mogu li da zamenim veličinu?", a: "Da, u roku od 14 dana, ako proizvod nije nošen i ima etiketu. Javite nam se telefonom ili porukom i dogovorićemo zamenu." },
    { q: "Da li mi treba nalog za kupovinu?", a: "Ne. Možete naručiti bez naloga. Uz nalog (prijava kodom sa e-maila) vidite sve svoje porudžbine i ne upisujete adresu svaki put." },
  ],
} as const;

export type AgeSlug = (typeof shop.ageGroups)[number]["slug"];
export type OccasionSlug = (typeof shop.occasions)[number]["slug"];
