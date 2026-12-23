"use client";

// Acceso al pedido (vive en el header para no tapar la carta) y panel "Mi pedido":
// lista con fotos que scrollea, y abajo, siempre a la vista, total, sucursal y envío.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { TakeawayBagIcon } from "@/components/ui/Icons";
import { TableBoard } from "@/components/sections/tables/TableBoard";
import { Wave } from "@/components/ui/Wave";
import { formatPrice } from "@/lib/formatPrice";
import { orderMessage, orderTotal, type OrderItem } from "@/lib/order";
import { whatsappUrl } from "@/lib/whatsapp";
import { useOrder } from "./OrderProvider";

export function OrderCart({ visible = true }: { visible?: boolean }) {
  const { items, lastAdded, isCartOpen, openCart, closeCart } = useOrder();
  const reduceMotion = useReducedMotion();
  const [noticeKey, setNoticeKey] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const count = items.reduce((total, item) => total + item.quantity, 0);

  // El aviso de "sumado" se muestra un momento cada vez que entra algo al pedido.
  useEffect(() => {
    if (!lastAdded) return;
    const show = window.setTimeout(() => setNoticeKey(lastAdded.key), 0);
    const hide = window.setTimeout(() => setNoticeKey(null), 1800);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [lastAdded]);

  const close = useCallback(() => {
    closeCart();
    triggerRef.current?.focus({ preventScroll: true });
  }, [closeCart]);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.button
            key="bolsa"
            ref={triggerRef}
            type="button"
            data-cart-target
            aria-label={`Abrir pedido, ${count} productos`}
            aria-expanded={isCartOpen}
            aria-controls="mi-pedido"
            onClick={openCart}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }
            }
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 380, damping: 26, mass: 0.8 }
            }
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-14 shrink-0 cursor-pointer place-items-center rounded-2xl border-2 border-bordo bg-white shadow-[3px_3px_0_0_var(--color-ink)] active:translate-y-0.5 motion-safe:transition-[translate] sm:size-16"
          >
            <motion.span
              key={`bolsa-${lastAdded?.key ?? 0}`}
              initial={false}
              animate={
                lastAdded && !reduceMotion
                  ? { rotate: [0, -14, 10, -5, 0] }
                  : {}
              }
              transition={{ duration: 0.5 }}
            >
              <TakeawayBagIcon className="size-10 sm:size-11" />
            </motion.span>
            {count > 0 && (
              <motion.span
                key={`cantidad-${count}`}
                aria-hidden="true"
                initial={reduceMotion ? false : { scale: 1.6 }}
                animate={{ scale: 1 }}
                className="absolute -right-2 -top-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-white bg-ink px-1 font-display text-base leading-none text-white sm:h-8 sm:min-w-8 sm:text-lg"
              >
                {count}
              </motion.span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {visible && noticeKey !== null && !isCartOpen && lastAdded && count > 0 && (
          <motion.p
            key={noticeKey}
            role="status"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_4.25rem)] right-4 z-40 max-w-[calc(100vw-2rem)] truncate rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-bordo shadow-[3px_3px_0_0_var(--color-ink)] sm:bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_4.75rem)]"
          >
            ✓ Sumaste {lastAdded.name}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>{isCartOpen && <OrderPanel onClose={close} />}</AnimatePresence>
    </>
  );
}

function OrderPanel({ onClose }: { onClose: () => void }) {
  const { items, branch, clearItems, startBranchPick } = useOrder();
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = orderTotal(items);
  const sheetMotion = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0, y: "100%" },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: "100%" },
        transition: {
          y: { type: "spring" as const, stiffness: 320, damping: 28, mass: 0.9 },
          opacity: { duration: 0.2 },
        },
      };

  // Mientras el panel está abierto la carta no se mueve y Escape lo cierra.
  useEffect(() => {
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-ink/55"
      />
      <motion.aside
        id="mi-pedido"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-title"
        {...sheetMotion}
        className="paper-bg fixed inset-x-0 bottom-0 z-[70] mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-2 border-b-0 border-ink text-ink"
      >
        <div className="relative shrink-0 bg-bordo px-5 pb-1 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="order-title" className="title-sticker title-sticker-light text-3xl">
              Mi pedido
            </h2>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Cerrar resumen del pedido"
              className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-ink bg-white text-2xl leading-none text-bordo shadow-[2px_2px_0_0_var(--color-ink)]"
            >
              ×
            </button>
          </div>
        </div>
        <Wave className="shrink-0 text-bordo" />

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 pb-8 pt-4 text-center">
            <TakeawayBagIcon className="size-20" />
            <p className="font-display text-2xl text-bordo">Tu bolsa está vacía</p>
            <p className="text-sm">Elegí una entrada o una tabla para empezar.</p>
            <button type="button" onClick={onClose} className="add-button">
              Mirar la carta
            </button>
          </div>
        ) : (
          <>
            <ul className="min-h-24 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-3 pt-1">
              {items.map((item) => (
                <OrderLine key={`${item.id}-${item.detail ?? ""}`} item={item} />
              ))}
            </ul>

            <div className="shrink-0 border-t-2 border-ink bg-white px-4 py-3">
              {branch ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0">
                    <span className="block text-xs font-bold text-bordo">
                      Pedís en
                    </span>
                    <span className="block truncate font-display text-xl leading-tight text-bordo">
                      {branch.name}
                    </span>
                  </p>
                  <Link
                    href="/sucursales"
                    onClick={startBranchPick}
                    className="shrink-0 rounded-full border-2 border-bordo bg-white px-3 py-1.5 text-xs font-bold text-bordo shadow-[2px_2px_0_0_var(--color-ink)] active:translate-y-0.5"
                  >
                    Cambiar
                  </Link>
                </div>
              ) : (
                <Link
                  href="/sucursales"
                  onClick={startBranchPick}
                  className="flex min-h-11 w-full items-center justify-center rounded-full border-2 border-bordo bg-white px-4 text-center text-sm font-bold text-bordo shadow-[2px_2px_0_0_var(--color-ink)] active:translate-y-0.5"
                >
                  Elegir sucursal para continuar
                </Link>
              )}
            </div>

            <div className="shrink-0 border-t-2 border-ink bg-blush px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              <div className="flex items-baseline justify-between font-display text-2xl text-bordo">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>

              {branch && (
                <a
                  href={whatsappUrl(branch.whatsapp, orderMessage(branch, items))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={clearItems}
                  className="add-button mt-2 w-full"
                >
                  Aceptar y enviar por WhatsApp
                </a>
              )}
            </div>
          </>
        )}
      </motion.aside>
    </>
  );
}

/** Un renglón del pedido. El detalle de una tabla armada se despliega solo si se pide. */
function OrderLine({ item }: { item: OrderItem }) {
  const { removeItem, setQuantity } = useOrder();

  return (
    <li className="rounded-2xl border-2 border-ink bg-white p-3 shadow-[3px_3px_0_0_var(--color-ink)]">
      <div className="flex gap-3">
        {item.table ? (
          <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bordo p-1">
            <div
              className="relative h-full shrink-0 overflow-hidden rounded-lg"
              style={{
                aspectRatio:
                  item.table.pieces === 15 ? "48 / 100" : "63 / 100",
              }}
            >
              <TableBoard
                pieces={item.table.pieces}
                image={item.table.image}
                filled={item.table.filled}
              />
            </div>
          </div>
        ) : (
          item.image && (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-bordo">
              <Image src={item.image} alt="" fill sizes="64px" className={item.id.startsWith("table-") ? "scale-125 object-contain" : "object-contain p-1"} />
            </div>
          )
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-tight">{item.name}</p>
          <p className="mt-1 font-display text-xl leading-none text-bordo">
            {formatPrice(item.price * item.quantity)}
          </p>
          <button
            type="button"
            onClick={() => removeItem(item.id)}
            className="mt-1 cursor-pointer text-xs font-bold text-bordo underline"
          >
            Quitar
          </button>
        </div>
        <div className="stepper self-end">
          <button
            type="button"
            onClick={() => setQuantity(item.id, item.quantity - 1)}
            aria-label={`Quitar una unidad de ${item.name}`}
          >
            −
          </button>
          <span className="min-w-5 text-center font-display text-lg">{item.quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity(item.id, item.quantity + 1)}
            aria-label={`Agregar una unidad de ${item.name}`}
          >
            +
          </button>
        </div>
      </div>

      {item.detail && (
        <details className="mt-2 border-t border-bordo/30 pt-2 text-xs">
          <summary className="cursor-pointer font-bold text-bordo">Ver rolls elegidos</summary>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {item.detail.split(", ").map((roll) => (
              <li key={roll} className="rounded-full bg-blush px-2 py-1 font-medium">
                {roll}
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}
