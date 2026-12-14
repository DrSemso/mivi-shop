export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort: number;
};

export type MenuGroup = {
  id: string;
  kind: "uzrast" | "prilika";
  slug: string;
  label: string;
  range: string | null;
  text: string | null;
  sort: number;
};

export type SizeOption = { label: string; stock: number };
export type SizeChart = { columns: string[]; rows: string[][] };

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  video?: string | null;
  category_id: string | null;
  age_groups: string[];
  occasions: string[];
  color: string | null;
  material: string | null;
  care: string | null;
  fit_note: string | null;
  sizes: SizeOption[];
  size_chart: SizeChart | null;
  is_featured: boolean;
  is_new: boolean;
  active: boolean;
  position?: number;
  created_at: string;
  updated_at?: string | null;
  category?: Pick<Category, "name" | "slug"> | null;
};

export type OrderStatus = "nova" | "potvrdjena" | "poslata" | "isporucena" | "otkazana";

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  title: string;
  size: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  number: number;
  user_id: string | null;
  email: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  note: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  tracking_number: string | null;
  created_at: string;
  order_items?: OrderItem[];
};

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  is_admin: boolean;
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  nova: "Nova",
  potvrdjena: "Potvrđena",
  poslata: "Poslata",
  isporucena: "Isporučena",
  otkazana: "Otkazana",
};

export const totalStock = (p: Pick<Product, "sizes">) => p.sizes.reduce((s, x) => s + (Number(x.stock) || 0), 0);

export type ReviewStatus = "na_cekanju" | "objavljena" | "sakrivena";
export type Review = {
  id: string;
  product_id: string;
  order_id: string;
  name: string;
  rating: number;
  body: string | null;
  size: string | null;
  status: ReviewStatus;
  created_at: string;
  product?: { title: string; slug: string } | null;
};
export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = { na_cekanju: "Na čekanju", objavljena: "Objavljena", sakrivena: "Sakrivena" };
