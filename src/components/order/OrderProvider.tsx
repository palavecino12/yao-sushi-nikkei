"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { branches } from "@/data/branches";
import type { OrderItem, OrderItemInput } from "@/lib/order";

type OrderContextValue = {
  items: OrderItem[];
  branchSlug: string | null;
  branch: (typeof branches)[number] | null;
  addItem: (item: OrderItemInput) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  setBranchSlug: (slug: string) => void;
  clearItems: () => void;
  /** Último producto sumado; `key` cambia en cada agregado para volver a animar. */
  lastAdded: { name: string; key: number } | null;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [branchSlug, setBranchSlugState] = useState<string | null>(null);

  const [lastAdded, setLastAdded] = useState<OrderContextValue["lastAdded"]>(null);

  const addItem = useCallback((item: OrderItemInput) => {
    setLastAdded((previous) => ({ name: item.name, key: (previous?.key ?? 0) + 1 }));
    setItems((current) => {
      const existing = current.find(
        (entry) => entry.id === item.id && entry.detail === item.detail,
      );
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id && entry.detail === item.detail
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) =>
      quantity > 0
        ? current.map((item) => (item.id === id ? { ...item, quantity } : item))
        : current.filter((item) => item.id !== id),
    );
  }, []);

  const setBranchSlug = useCallback((slug: string) => {
    setBranchSlugState(slug);
  }, []);

  const clearItems = useCallback(() => setItems([]), []);

  const branch = useMemo(
    () => branches.find((item) => item.slug === branchSlug) ?? null,
    [branchSlug],
  );

  const value = useMemo(
    () => ({
      items,
      branchSlug,
      branch,
      addItem,
      removeItem,
      setQuantity,
      setBranchSlug,
      clearItems,
      lastAdded,
    }),
    [
      items,
      branchSlug,
      branch,
      addItem,
      removeItem,
      setQuantity,
      setBranchSlug,
      clearItems,
      lastAdded,
    ],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder debe usarse dentro de OrderProvider");
  }
  return context;
}
