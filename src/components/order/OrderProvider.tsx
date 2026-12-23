"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { branches } from "@/data/branches";
import type { OrderItem, OrderItemInput } from "@/lib/order";
import { FlyingProduct, type ProductFlight } from "./FlyingProduct";
import type { FlightOrigin } from "./FlyingToCart";

type OrderContextValue = {
  items: OrderItem[];
  branchSlug: string | null;
  branch: (typeof branches)[number] | null;
  addItem: (item: OrderItemInput) => void;
  /** Suma el producto recién cuando el vuelo llega a la bolsa. */
  addItemFlying: (item: OrderItemInput, source?: FlightOrigin) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  setBranchSlug: (slug: string) => void;
  clearItems: () => void;
  /** Panel "Mi pedido" abierto, controlado acá para poder abrirlo al volver de sucursales. */
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** El cliente viene del carrito a elegir sucursal en `/sucursales`. */
  pickingBranch: boolean;
  startBranchPick: () => void;
  finishBranchPick: () => void;
  /** Último producto sumado; `key` cambia en cada agregado para volver a animar. */
  lastAdded: { name: string; key: number } | null;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [branchSlug, setBranchSlugState] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [pickingBranch, setPickingBranch] = useState(false);

  const [lastAdded, setLastAdded] = useState<OrderContextValue["lastAdded"]>(null);
  const [flights, setFlights] = useState<ProductFlight[]>([]);
  const flightIdRef = useRef(0);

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

  const addItemFlying = useCallback(
    (item: OrderItemInput, source?: FlightOrigin) => {
      if (!source || !item.image || typeof document === "undefined") {
        addItem(item);
        return;
      }

      const target = document.querySelector<HTMLElement>("[data-cart-target]");
      if (!target) {
        addItem(item);
        return;
      }

      const targetRect = target.getBoundingClientRect();
      if (targetRect.width <= 0 || targetRect.height <= 0) {
        addItem(item);
        return;
      }

      flightIdRef.current += 1;
      setFlights((current) => [
        ...current,
        {
          id: flightIdRef.current,
          item,
          from: source,
          to: {
            x: targetRect.left + targetRect.width / 2,
            y: targetRect.top + targetRect.height / 2,
          },
        },
      ]);
    },
    [addItem],
  );

  const completeFlight = useCallback(
    (id: number, item: OrderItemInput) => {
      setFlights((current) =>
        current.filter((flight) => flight.id !== id),
      );
      addItem(item);
    },
    [addItem],
  );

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

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const startBranchPick = useCallback(() => {
    setIsCartOpen(false);
    setPickingBranch(true);
  }, []);
  const finishBranchPick = useCallback(() => setPickingBranch(false), []);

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
      addItemFlying,
      removeItem,
      setQuantity,
      setBranchSlug,
      clearItems,
      isCartOpen,
      openCart,
      closeCart,
      pickingBranch,
      startBranchPick,
      finishBranchPick,
      lastAdded,
    }),
    [
      items,
      branchSlug,
      branch,
      addItem,
      addItemFlying,
      removeItem,
      setQuantity,
      setBranchSlug,
      clearItems,
      isCartOpen,
      openCart,
      closeCart,
      pickingBranch,
      startBranchPick,
      finishBranchPick,
      lastAdded,
    ],
  );

  return (
    <OrderContext.Provider value={value}>
      {children}
      {flights.map((flight) => (
        <FlyingProduct
          key={flight.id}
          flight={flight}
          onComplete={() => completeFlight(flight.id, flight.item)}
        />
      ))}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder debe usarse dentro de OrderProvider");
  }
  return context;
}
