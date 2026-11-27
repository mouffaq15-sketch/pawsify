"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  slug: string;
  name: string;
  size: string | null;
  unitPrice: number | null;
  image: string | null;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number | null;
  loaded: boolean;
  addItem: (item: Omit<CartItem, "qty">, qty: number) => void;
  removeItem: (slug: string, size: string | null) => void;
  setQty: (slug: string, size: string | null, qty: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "pawsify-cart-v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Defer the browser-only read until after hydration; avoid writing an empty cart first.
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed.filter((i): i is CartItem =>
              i && typeof i.slug === "string" && typeof i.name === "string" &&
              Number.isSafeInteger(i.qty) && i.qty > 0 && i.qty <= 99 &&
              (i.unitPrice === null || (Number.isSafeInteger(i.unitPrice) && i.unitPrice >= 0)),
            ));
          }
        }
      } catch {
        // Ignore corrupted or inaccessible storage.
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full or unavailable
    }
  }, [items, loaded]);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty: number) => {
    if (qty <= 0) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.slug === item.slug && i.size === item.size);
      if (idx === -1) return [...prev, { ...item, qty }];
      const next = [...prev];
      next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + qty) };
      return next;
    });
  }, []);

  const removeItem = useCallback((slug: string, size: string | null) => {
    setItems((prev) => prev.filter((i) => !(i.slug === slug && i.size === size)));
  }, []);

  const setQty = useCallback((slug: string, size: string | null, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => !(i.slug === slug && i.size === size));
      return prev.map((i) =>
        i.slug === slug && i.size === size ? { ...i, qty: Math.min(99, qty) } : i,
      );
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const hasUnknown = items.some((i) => i.unitPrice === null);
    const subtotal =
      items.length === 0 ? null : hasUnknown ? null : items.reduce((s, i) => s + (i.unitPrice ?? 0) * i.qty, 0);
    return { items, count, subtotal, loaded, addItem, removeItem, setQty, clear };
  }, [items, loaded, addItem, removeItem, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
