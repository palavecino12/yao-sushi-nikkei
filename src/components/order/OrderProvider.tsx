"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { branches } from "@/data/branches";
import type { OrderItem, OrderItemInput } from "@/lib/order";
import { FlyingProduct, type ProductFlight } from "./FlyingProduct";
import type { FlightOrigin } from "./FlyingToCart";

export type ReservationDraft = {
  branchSlug: string;
  people: number;
};

const RESERVATION_STORAGE_KEY = "yao:reservation-draft:v1";

function parseReservationDraft(stored: string): ReservationDraft | null {
  try {
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { branchSlug, people } = parsed as {
      branchSlug?: unknown;
      people?: unknown;
    };
    if (
      typeof branchSlug !== "string" ||
      !branches.some((branch) => branch.slug === branchSlug) ||
      typeof people !== "number" ||
      !Number.isInteger(people) ||
      people < 1
    ) {
      return null;
    }
    return { branchSlug, people };
  } catch {
    return null;
  }
}

// Borrador de reserva compartido entre rutas y persistido en el navegador.
let reservationDraftCache: ReservationDraft | null | undefined;
const reservationListeners = new Set<() => void>();

function readReservationDraft(): ReservationDraft | null {
  if (reservationDraftCache !== undefined) return reservationDraftCache;
  try {
    const stored = window.localStorage.getItem(RESERVATION_STORAGE_KEY);
    reservationDraftCache = stored ? parseReservationDraft(stored) : null;
  } catch {
    reservationDraftCache = null;
  }
  return reservationDraftCache;
}

function getReservationDraft() {
  return readReservationDraft();
}

function getServerReservationDraft() {
  return null;
}

function subscribeReservationDraft(listener: () => void) {
  reservationListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== RESERVATION_STORAGE_KEY) return;
    reservationDraftCache = undefined;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    reservationListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeReservationDraft(draft: ReservationDraft | null) {
  reservationDraftCache = draft;
  try {
    if (draft) {
      window.localStorage.setItem(RESERVATION_STORAGE_KEY, JSON.stringify(draft));
    } else {
      window.localStorage.removeItem(RESERVATION_STORAGE_KEY);
    }
  } catch {
    // Sin persistencia si el navegador no permite escribir.
  }
  for (const listener of reservationListeners) listener();
}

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
  /** Último producto sumado; `key` cambia en cada agregado para volver a animar. */
  lastAdded: { name: string; key: number } | null;
  /** Borrador de reserva de sushi libre que quedó pendiente de enviar. */
  reservationDraft: ReservationDraft | null;
  saveReservationDraft: (draft: ReservationDraft) => void;
  clearReservationDraft: () => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [branchSlug, setBranchSlugState] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<OrderContextValue["lastAdded"]>(null);
  const [flights, setFlights] = useState<ProductFlight[]>([]);
  const flightIdRef = useRef(0);
  const reservationDraft = useSyncExternalStore(
    subscribeReservationDraft,
    getReservationDraft,
    getServerReservationDraft,
  );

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

  const saveReservationDraft = useCallback((draft: ReservationDraft) => {
    writeReservationDraft(draft);
  }, []);
  const clearReservationDraft = useCallback(() => {
    writeReservationDraft(null);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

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
      lastAdded,
      reservationDraft,
      saveReservationDraft,
      clearReservationDraft,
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
      lastAdded,
      reservationDraft,
      saveReservationDraft,
      clearReservationDraft,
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
