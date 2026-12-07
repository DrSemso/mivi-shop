"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  key: string; // productId|size
  id: string;
  slug: string;
  title: string;
  size: string;
  price: number;
  image: string | null;
  quantity: number;
  maxQty: number;
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "quantity" | "key">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Usklađuje stavku sa stanjem koje je javio server (0 = uklanja). */
  syncStock: (key: string, available: number) => void;
  lastAdded: CartLine | null;
  dismissAdded: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "mivi-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartLine | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, loaded]);

  const add = useCallback((line: Omit<CartLine, "quantity" | "key">, qty = 1) => {
    const key = `${line.id}|${line.size}`;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, ...line, quantity: Math.min(l.quantity + qty, line.maxQty) } : l));
      return [...prev, { ...line, key, quantity: Math.min(qty, line.maxQty) }];
    });
    setLastAdded({ ...line, key, quantity: qty });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(qty, l.maxQty)) } : l)));
  }, []);
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);
  const syncStock = useCallback((key: string, available: number) => {
    setLines((prev) =>
      available <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, maxQty: available, quantity: Math.min(l.quantity, available) } : l)),
    );
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotal: lines.reduce((s, l) => s + l.quantity * l.price, 0),
      add, setQty, remove, clear, syncStock, lastAdded,
      dismissAdded: () => setLastAdded(null),
    }),
    [lines, add, setQty, remove, clear, syncStock, lastAdded],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
