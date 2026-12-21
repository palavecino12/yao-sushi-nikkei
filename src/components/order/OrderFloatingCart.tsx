"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { branches } from "@/data/branches";
import { formatPrice } from "@/lib/formatPrice";
import { orderMessage, orderTotal } from "@/lib/order";
import { whatsappUrl } from "@/lib/whatsapp";
import { ShoppingBagIcon } from "@/components/ui/Icons";
import { useOrder } from "./OrderProvider";

export function OrderFloatingCart() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const {
    items,
    branch,
    setBranchSlug,
    removeItem,
    setQuantity,
    clearItems,
  } = useOrder();

  if (pathname !== "/") return null;

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const total = orderTotal(items);

  return (
    <>
      <button
        type="button"
        aria-label={`Abrir pedido, ${count} productos`}
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 grid size-18 place-items-center rounded-full border-2 border-ink bg-sol text-white shadow-[4px_4px_0_0_var(--color-ink)] transition-transform hover:-translate-y-1 sm:bottom-6 sm:right-6"
      >
        <ShoppingBagIcon className="size-13" />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[53%] grid min-w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white px-1.5 py-0.5 font-display text-sm leading-none text-bordo"
        >
          {count}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Cerrar pedido"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-40 bg-ink/45"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-title"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-3xl border-t-4 border-bordo bg-paper p-5 shadow-[0_-6px_0_0_var(--color-ink)] sm:inset-y-4 sm:left-auto sm:right-4 sm:bottom-auto sm:w-[min(100%-2rem,25rem)] sm:rounded-3xl sm:border-4 sm:shadow-[5px_5px_0_0_var(--color-ink)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-sol">YAO</p>
                  <h2 id="order-title" className="font-display text-3xl text-bordo">
                    Mi pedido
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid size-10 place-items-center rounded-full border-2 border-bordo bg-white font-bold text-bordo"
                  aria-label="Cerrar resumen del pedido"
                >
                  ×
                </button>
              </div>

              {items.length === 0 ? (
                <p className="mt-8 rounded-2xl bg-blush p-5 text-center font-medium">
                  Todavía no agregaste nada. Elegí una entrada o una tabla para empezar.
                </p>
              ) : (
                <>
                  <ul className="mt-5 space-y-3">
                    {items.map((item) => (
                      <li key={item.id} className="rounded-2xl border-2 border-bordo/20 bg-white p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold leading-tight">{item.name}</p>
                            {item.detail && (
                              <p className="mt-1 text-xs text-ink/70">{item.detail}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="text-xs font-bold text-bordo underline"
                          >
                            Quitar
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setQuantity(item.id, item.quantity - 1)}
                              className="grid size-8 place-items-center rounded-full border-2 border-bordo bg-white font-display text-xl text-bordo"
                              aria-label={`Quitar una unidad de ${item.name}`}
                            >
                              −
                            </button>
                            <span className="min-w-5 text-center font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(item.id, item.quantity + 1)}
                              className="grid size-8 place-items-center rounded-full border-2 border-bordo bg-bordo font-display text-xl text-white"
                              aria-label={`Agregar una unidad de ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                          <span className="font-display text-lg text-bordo">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-center justify-between border-t-2 border-bordo pt-3">
                    <span className="font-display text-2xl text-bordo">Total</span>
                    <span className="font-display text-2xl text-bordo">{formatPrice(total)}</span>
                  </div>

                  <label className="mt-5 block text-sm font-bold">
                    ¿En qué sucursal retirás o pedís?
                    <select
                      value={branch?.slug ?? ""}
                      onChange={(event) => setBranchSlug(event.target.value)}
                      className="mt-2 w-full rounded-xl border-2 border-bordo bg-white px-3 py-2 font-sans text-sm font-normal text-ink"
                    >
                      <option value="" disabled>
                        Elegí una sucursal
                      </option>
                      {branches.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {branch ? (
                    <a
                      href={whatsappUrl(branch.whatsapp, orderMessage(branch, items))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={clearItems}
                      className="button-solid mt-5 flex w-full justify-center text-center"
                    >
                      Aceptar y enviar por WhatsApp
                    </a>
                  ) : (
                    <p className="mt-4 text-center text-sm font-medium text-bordo">
                      Elegí una sucursal para continuar con el pedido.
                    </p>
                  )}
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
