import type { Category, Product, SizeChart } from "./types";

// Primer kataloga: prikazuje se dok baza (Supabase) nije povezana, da se izgled može pregledati odmah.

export const demoCategories: Category[] = [
  ["Majice", "majice"], ["Košulje", "kosulje"], ["Duksevi i džemperi", "duksevi"], ["Pantalone i farmerke", "pantalone"],
  ["Šorcevi", "sorcevi"], ["Jakne", "jakne"], ["Kompleti", "kompleti"], ["Odela i prsluci", "odela"], ["Pidžame", "pidzame"], ["Bodi i zeke", "bodi"],
].map(([name, slug], i) => ({ id: `c${i + 1}`, name, slug, description: null, sort: i + 1 }));

const cat = (slug: string) => demoCategories.find((c) => c.slug === slug)!;

const kidsChart: SizeChart = {
  columns: ["Veličina", "Visina (cm)", "Obim grudi (cm)", "Dužina (cm)"],
  rows: [
    ["4 god / 104", "98–104", "56", "42"],
    ["6 god / 116", "110–116", "60", "46"],
    ["8 god / 128", "122–128", "64", "50"],
    ["10 god / 140", "134–140", "68", "54"],
    ["12 god / 152", "146–152", "74", "58"],
  ],
};
const kidsSizes = (stock: number[]) => kidsChart.rows.map((r, i) => ({ label: r[0], stock: stock[i] ?? 0 }));

const babyChart: SizeChart = {
  columns: ["Veličina", "Uzrast", "Visina (cm)"],
  rows: [["62", "2–3 meseca", "57–62"], ["68", "4–6 meseci", "63–68"], ["74", "6–9 meseci", "69–74"], ["80", "9–12 meseci", "75–80"], ["86", "12–18 meseci", "81–86"]],
};

let n = 0;
function p(x: Partial<Product> & Pick<Product, "title" | "price">): Product {
  n++;
  const slug = x.title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "dj").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  return {
    id: `p${n}`, slug, description: null, compare_at_price: null, images: [], category_id: null, age_groups: [], occasions: [],
    color: null, material: null, care: "Pranje na 30 °C, peglanje na niskoj temperaturi.", fit_note: null, sizes: kidsSizes([3, 5, 4, 2, 0]),
    size_chart: kidsChart, is_featured: false, is_new: false, active: true,
    position: n, created_at: new Date(Date.UTC(2026, 11, 1) - n * 86400e3).toISOString(), ...x,
  };
}

export const demoProducts: Product[] = [
  p({ title: "Pamučna majica sa jedrilicom", price: 1490, category_id: cat("majice").id, age_groups: ["2-5-godina"], occasions: ["igra"], color: "Teget", material: "100% organski pamuk", is_featured: true, is_new: true, description: "Mekana majica kratkih rukava sa vezenom jedrilicom na grudima.\n\nPamuk se ne skuplja posle pranja i ostaje mekan." }),
  p({ title: "Oxford košulja Luka", price: 2790, category_id: cat("kosulje").id, age_groups: ["2-5-godina", "3-6-godina"], occasions: ["skola", "svecano", "proslava"], color: "Svetloplava", material: "100% pamuk", is_featured: true, fit_note: "Kroj je uži u ramenima. Ako je dete između dve veličine, uzmite veću.", description: "Klasična košulja sa kragnom na dugmiće, za školu i svečane prilike." }),
  p({ title: "Pleteni džemper Teodor", price: 3490, compare_at_price: 3990, category_id: cat("duksevi").id, age_groups: ["2-5-godina", "3-6-godina"], occasions: ["skola", "svecano"], color: "Krem", material: "70% pamuk, 30% vuna", is_featured: true, description: "Topli džemper sa ribarskim pletom. Lepo stoji preko košulje." }),
  p({ title: "Chino pantalone Marko", price: 2990, category_id: cat("pantalone").id, age_groups: ["2-5-godina", "3-6-godina"], occasions: ["skola", "svecano"], color: "Bež", material: "98% pamuk, 2% elastin", is_new: true, fit_note: "Struk ima unutrašnju gumu za podešavanje.", description: "Pantalone sa malo elastina, za ceo dan u školi bez stezanja." }),
  p({ title: "Prošiveni prsluk", price: 3990, category_id: cat("jakne").id, age_groups: ["2-5-godina", "3-6-godina"], occasions: ["igra"], color: "Maslinasta", material: "Spolja 100% poliester, punjenje od recikliranih vlakana", is_new: true, description: "Lagan prsluk za prelazni period. Staje u ranac." }),
  p({ title: "Svečani komplet Mali gospodin", price: 5990, category_id: cat("odela").id, age_groups: ["2-5-godina"], occasions: ["svecano", "proslava"], color: "Teget", material: "65% poliester, 35% viskoza", is_featured: true, description: "Komplet od sakoa, pantalona i leptir mašne, za svadbe, krštenja i proslave." }),
  p({ title: "Pidžama sa zvezdama", price: 1990, category_id: cat("pidzame").id, age_groups: ["2-5-godina"], occasions: ["pidzame"], color: "Siva", material: "100% pamuk", is_new: true, description: "Dvodelna pidžama od mekanog pamuka." }),
  p({ title: "Bodi set od 3 komada", price: 2290, category_id: cat("bodi").id, age_groups: ["9-24-meseca"], occasions: ["pidzame"], color: "Pesak, krem, teget", material: "100% organski pamuk", is_new: true, size_chart: babyChart, sizes: babyChart.rows.map((r, i) => ({ label: r[0], stock: [4, 6, 6, 3, 2][i] })), description: "Tri bodija dugih rukava sa preklopom na ramenu, lako se oblače." }),
  p({ title: "Trenerka Sport", price: 3290, category_id: cat("kompleti").id, age_groups: ["3-6-godina"], occasions: ["igra"], color: "Teget", material: "80% pamuk, 20% poliester", description: "Duks sa rajsferšlusom i donji deo sa manžetnama." }),
  p({ title: "Lanene bermude", price: 1890, compare_at_price: 2290, category_id: cat("sorcevi").id, age_groups: ["2-5-godina", "3-6-godina"], occasions: ["igra", "proslava"], color: "Pesak", material: "55% lan, 45% pamuk", description: "Lagane bermude za tople dane." }),
].map((x) => ({ ...x, category: demoCategories.find((c) => c.id === x.category_id) ?? null }));
