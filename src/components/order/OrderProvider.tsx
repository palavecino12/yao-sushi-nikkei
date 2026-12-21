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
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [branchSlug, setBranchSlugState] = useState<string | null>(null);

  const addItem = useCallback((item: OrderItemInput) => {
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
