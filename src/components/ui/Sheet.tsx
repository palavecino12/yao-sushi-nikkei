"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useIsDesk } from "@/lib/useIsDesk";
import { Wave } from "./Wave";

type SheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Repite el encabezado ondulado del panel "Mi pedido". */
  withHeaderWave?: boolean;
  /** Variante de panel grande, con las proporciones de "Mi pedido". */
  variant?: "default" | "order";
  /** Usa la misma entrada y salida que el panel "Mi pedido". */
  animation?: "default" | "order";
  /** Controla la apertura sin desmontar el panel antes de la animación de salida. */
  open?: boolean;
};

/**
 * Cartita emergente: sube desde abajo en el celular y queda centrada en escritorio.
 * Usa `<dialog>`, que ya trae el cierre con Escape y mantiene el foco adentro.
 * El portal la saca de la sección para que no la recorten la ola ni el scroll.
 */
export function Sheet({
  title,
  onClose,
  children,
  withHeaderWave = false,
  variant = "default",
  animation = "default",
  open,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isOrderVariant = variant === "order";
  const isOrderAnimation = animation === "order";
  const reduceMotion = useReducedMotion();
  const isDesk = useIsDesk();
  const isOpen = open ?? true;
  const isControlled = open !== undefined;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen || dialog.open) return;

    dialog.showModal();
    // Evita que `showModal()` deje el foco en la cruz del encabezado.
    dialog.focus({ preventScroll: true });
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  function requestClose() {
    if (isControlled) {
      onClose();
    } else {
      ref.current?.close();
    }
  }

  const panelMotion =
    reduceMotion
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

  return createPortal(
    <motion.dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      onClose={() => {
        // El cierre nativo posterior a la animación no debe cambiar el estado otra vez.
        if (!isControlled || isOpen) onClose();
      }}
      onCancel={
        isControlled
          ? (event) => {
              event.preventDefault();
              requestClose();
            }
          : undefined
      }
      // Un toque en el fondo oscuro (fuera de la cartita) también la cierra.
      onClick={(event) => event.target === event.currentTarget && requestClose()}
      data-motion={animation}
      className={
        isOrderAnimation
          ? "sheet fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-visible rounded-none border-0 bg-transparent p-0 text-ink focus:outline-none backdrop:bg-transparent"
          : `sheet paper-bg mx-auto mb-0 mt-auto w-full overflow-hidden rounded-t-3xl border-2 border-b-0 border-ink text-ink focus:outline-none backdrop:bg-ink/60 desk:my-auto desk:rounded-3xl desk:border-b-2 ${
              isOrderVariant
                ? "max-h-[92dvh] max-w-lg desk:max-w-[36rem]"
                : "max-h-[88dvh] max-w-md"
            }`
      }
      >
        <AnimatePresence
          initial={false}
        onExitComplete={() => {
          if (isControlled && ref.current?.open) ref.current.close();
        }}
      >
        {isOrderAnimation && (!isControlled || isOpen) && (
          <motion.div
            aria-hidden="true"
            onClick={requestClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.12 : 0.2 }}
            className="fixed inset-0 z-[60] bg-ink/55"
          />
        )}
        {(!isControlled || isOpen) && (
          <motion.div
            key="sheet-panel"
            {...(isOrderAnimation ? panelMotion : {})}
            className={
              isOrderAnimation
                ? "paper-bg fixed inset-x-0 bottom-0 z-[70] mx-auto flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-2 border-b-0 border-ink text-ink desk:inset-y-0 desk:left-auto desk:right-0 desk:mx-0 desk:max-h-none desk:max-w-[36rem] desk:rounded-l-3xl desk:rounded-tr-none desk:border-y-0 desk:border-r-0"
                : `flex ${isOrderVariant ? "max-h-[92dvh]" : "max-h-[88dvh]"} flex-col`
            }
          >
            <div
              className={`flex shrink-0 items-center justify-between gap-3 bg-bordo ${
                isOrderVariant ? "px-5 pb-1 pt-4 desk:px-8 desk:pt-7" : "px-5 py-3"
              } ${withHeaderWave ? "" : "border-b-2 border-ink"}`}
            >
              <h2
                id={titleId}
                className={`title-sticker title-sticker-light ${
                  isOrderVariant ? "text-3xl desk:text-5xl" : "text-3xl"
                }`}
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Cerrar"
                className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-ink bg-white text-2xl leading-none text-bordo shadow-[2px_2px_0_0_var(--color-ink)]"
              >
                ×
              </button>
            </div>
            {withHeaderWave && <Wave className="shrink-0 text-bordo" />}
            {isOrderVariant ? (
              <div className="flex min-h-0 flex-1 flex-col text-left">{children}</div>
            ) : (
              <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 text-left">
                {children}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.dialog>,
    document.body,
  );
}
