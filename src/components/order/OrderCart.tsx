"use client";

// Bolsa flotante del pedido (la monta `SiteHeader`, visible solo dentro de la carta) y panel "Mi pedido":
// lista con fotos que scrollea, y abajo, siempre a la vista, total, sucursal y envío.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, PinIcon, TakeawayBagIcon, TrashIcon } from "@/components/ui/Icons";
import { TableBoard } from "@/components/sections/tables/TableBoard";
import { Wave } from "@/components/ui/Wave";
import { formatPrice } from "@/lib/formatPrice";
import { useIsDesk } from "@/lib/useIsDesk";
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
            aria-label={`Abrir pedido, ${count} productos, total ${formatPrice(orderTotal(items))}`}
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
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid size-14 shrink-0 cursor-pointer place-items-center rounded-2xl border-2 border-bordo bg-white shadow-[3px_3px_0_0_var(--color-ink)] active:translate-y-0.5 motion-safe:transition-[translate] sm:size-16 desk:bottom-6 desk:right-6 desk:flex desk:h-16 desk:w-auto xl:desk:h-20 xl:desk:min-w-72 desk:items-center desk:gap-4 desk:border-ink desk:bg-bordo desk:pl-3 desk:pr-6 desk:text-left desk:text-white desk:shadow-[6px_6px_0_0_var(--color-ink)] desk:hover:translate-y-[-3px]"
          >
            <motion.span
              className="desk:grid desk:size-11 xl:desk:size-14 desk:shrink-0 desk:place-items-center desk:rounded-xl desk:bg-paper"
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
            <span className="hidden flex-col desk:flex">
              <span className="font-display text-2xl leading-none">Mi pedido</span>
              <span className="mt-1.5 text-sm font-medium text-blush">
                {count === 0
                  ? "Todavía vacío"
                  : `${count} ${count === 1 ? "producto" : "productos"} · ${formatPrice(orderTotal(items))}`}
              </span>
            </span>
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
            className="pointer-events-none fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_4.25rem)] right-4 z-40 max-w-[calc(100vw-2rem)] truncate rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-bordo shadow-[3px_3px_0_0_var(--color-ink)] sm:bottom-[calc(max(1rem,env(safe-area-inset-bottom))_+_4.75rem)] desk:bottom-32 desk:right-6 desk:px-5 desk:py-2 desk:text-sm"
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
  const { items, branch, clearItems } = useOrder();
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = orderTotal(items);
  const isDesk = useIsDesk();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const sheetMotion = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: isDesk ? { opacity: 0, x: "100%" } : { opacity: 0, y: "100%" },
        animate: { opacity: 1, x: 0, y: 0 },
        exit: isDesk ? { opacity: 0, x: "100%" } : { opacity: 0, y: "100%" },
        transition: {
          x: { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.9 },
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
        className="paper-bg fixed inset-x-0 bottom-0 z-[70] mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-2 border-b-0 border-ink text-ink desk:inset-y-0 desk:left-auto desk:right-0 desk:mx-0 desk:max-h-none desk:max-w-[36rem] desk:rounded-l-3xl desk:rounded-tr-none desk:border-y-0 desk:border-r-0"
      >
        <div className="relative shrink-0 bg-bordo px-5 pb-1 pt-4 desk:px-8 desk:pt-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="order-title" className="title-sticker title-sticker-light text-3xl desk:text-5xl">
                Mi pedido
              </h2>
              <p className="mt-3 hidden text-sm font-medium text-blush desk:block">
                Tu mesa nikkei, a un mensaje de distancia.
              </p>
            </div>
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

        <AnimatePresence mode="wait" initial={false}>
          {items.length === 0 ? (
            <motion.div
              key="vacia"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0.12 : 0.2, ease: "easeOut" }}
              className="flex flex-col items-center gap-4 px-6 pb-8 pt-4 text-center desk:flex-1 desk:justify-center desk:gap-6"
            >
              <TakeawayBagIcon className="size-20 desk:size-40" />
              <p className="font-display text-2xl text-bordo desk:text-4xl">Tu bolsa está vacía</p>
              <p className="text-sm">Elegí una entrada o una tabla para empezar.</p>
              <button type="button" onClick={onClose} className="add-button">
                Mirar el menú
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="pedido"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : {
                      opacity: 0,
                      y: 8,
                      transition: { duration: 0.18, ease: "easeOut" },
                    }
              }
              className="flex min-h-0 flex-1 flex-col"
            >
              <ul className="min-h-24 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 pt-1 desk:px-8 desk:pb-6 desk:pt-3">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <OrderLine key={`${item.id}-${item.detail ?? ""}`} item={item} />
                  ))}
                </AnimatePresence>
              </ul>

              <div className="shrink-0 border-t-2 border-ink bg-white px-4 py-3 desk:px-8 desk:py-4">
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
                      className="shrink-0 rounded-full border-2 border-bordo bg-white px-3 py-1.5 text-xs font-bold text-bordo shadow-[2px_2px_0_0_var(--color-ink)] active:translate-y-0.5"
                    >
                      Cambiar
                    </Link>
                  </div>
                ) : (
                  <div>
                    <Link
                      href="/sucursales"
                      className="add-button w-full !min-h-12 !gap-2 !border-ink !bg-bordo !px-4 !text-xl !shadow-[4px_4px_0_0_var(--color-ink)] desk:!min-h-14 desk:!text-2xl"
                    >
                      <PinIcon className="size-5 shrink-0 text-sol desk:size-6" />
                      Elegir sucursal para continuar
                    </Link>
                    <p className="mt-2 text-center text-xs font-medium text-ink/60">
                      Sin sucursal no podemos enviar tu pedido.
                    </p>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t-2 border-ink bg-blush px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 desk:px-8 desk:pb-6 desk:pt-5">
                <p className="mb-2 hidden justify-between text-sm font-medium desk:flex">
                  <span>Productos</span>
                  <span className="tabular-nums">{count}</span>
                </p>
                <div className="flex items-baseline justify-between font-display text-2xl text-bordo desk:border-t-4 desk:border-dotted desk:border-bordo/40 desk:pt-3 desk:text-3xl">
                  <span>Total</span>
                  <span className="tabular-nums desk:text-5xl">{formatPrice(total)}</span>
                </div>

                {branch && (
                  <a
                    href={whatsappUrl(branch.whatsapp, orderMessage(items))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={clearItems}
                    className="add-button mt-2 w-full desk:mt-4 desk:!min-h-14 desk:!text-2xl"
                  >
                    Aceptar y enviar por WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}

/** Un renglón del pedido. El detalle de una tabla armada se despliega solo si se pide. */
function OrderLine({ item }: { item: OrderItem }) {
  const { removeItem, setQuantity } = useOrder();
  const reduceMotion = useReducedMotion();
  const [detailOpen, setDetailOpen] = useState(false);
  const detailId = useId();

  return (
    <motion.li
      layout={false}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        reduceMotion
          ? { opacity: 0, transition: { duration: 0.12 } }
          : {
              opacity: 0,
              x: -14,
              height: 0,
              marginBottom: 0,
              paddingTop: 0,
              paddingBottom: 0,
              borderTopWidth: 0,
              borderBottomWidth: 0,
              transition: { duration: 0.22, ease: "easeOut" },
            }
      }
      transition={{ duration: reduceMotion ? 0.12 : 0.2, ease: "easeOut" }}
      className="mb-3 overflow-hidden rounded-2xl border-2 border-ink bg-white p-3 shadow-[3px_3px_0_0_var(--color-ink)] last:mb-0 desk:mb-4 desk:p-4"
    >
      <div className="flex gap-3 desk:gap-5">
        {item.table ? (
          <div className="relative flex size-16 shrink-0 desk:size-24 items-center justify-center overflow-hidden rounded-xl bg-bordo p-1">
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
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-bordo desk:size-24">
              <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 180px, 64px" quality={90} className={item.id.startsWith("table-") ? "scale-125 object-contain" : "object-contain p-1"} />
            </div>
          )
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-tight desk:text-lg">{item.name}</p>
          {item.note && (
            <p className="mt-0.5 text-xs font-medium leading-snug text-ink/60 desk:text-sm">
              {item.note}
            </p>
          )}
          <p className="mt-1 hidden text-sm text-ink/60 desk:block">{formatPrice(item.price)} c/u</p>
          <p className="mt-1 font-display text-xl leading-none text-bordo desk:mt-2 desk:text-3xl">
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>
        <div className="stepper self-end">
          <button
            type="button"
            onClick={() =>
              item.quantity > 1
                ? setQuantity(item.id, item.quantity - 1)
                : removeItem(item.id)
            }
            aria-label={
              item.quantity > 1
                ? `Quitar una unidad de ${item.name}`
                : `Eliminar ${item.name} del pedido`
            }
          >
            {item.quantity > 1 ? (
              "−"
            ) : (
              <TrashIcon className="size-6" />
            )}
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
        <div className="mt-2 border-t border-bordo/30 pt-2 text-xs">
          <button
            type="button"
            aria-expanded={detailOpen}
            aria-controls={detailId}
            onClick={() => setDetailOpen((open) => !open)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 text-left font-bold text-bordo"
          >
            Ver piezas seleccionadas
            <motion.span
              aria-hidden="true"
              animate={{ rotate: detailOpen && !reduceMotion ? 180 : 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="grid shrink-0 place-items-center"
            >
              <ChevronDownIcon className="size-4" />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {detailOpen && (
              <motion.div
                key="piezas"
                id={detailId}
                initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0.12 : 0.2,
                  ease: "easeOut",
                }}
                className="overflow-hidden"
              >
                <ul className="flex flex-wrap gap-1.5 pt-2">
                  {item.detail.split(", ").map((roll) => (
                    <li
                      key={roll}
                      className="rounded-full bg-blush px-2 py-1 font-medium"
                    >
                      {roll}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.li>
  );
}
