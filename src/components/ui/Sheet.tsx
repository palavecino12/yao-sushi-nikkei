"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Wave } from "./Wave";

type SheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Repite el encabezado ondulado del panel "Mi pedido". */
  withHeaderWave?: boolean;
  /** Variante de panel grande, con las proporciones de "Mi pedido". */
  variant?: "default" | "order";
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
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isOrderVariant = variant === "order";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // Evita que `showModal()` deje el foco en la cruz del encabezado.
    dialog.focus({ preventScroll: true });
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      onClose={onClose}
      // Un toque en el fondo oscuro (fuera de la cartita) también la cierra.
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      className={`sheet paper-bg mx-auto mb-0 mt-auto w-full overflow-hidden rounded-t-3xl border-2 border-b-0 border-ink text-ink focus:outline-none backdrop:bg-ink/60 desk:my-auto desk:rounded-3xl desk:border-b-2 ${
        isOrderVariant
          ? "max-h-[92dvh] max-w-lg desk:max-w-[36rem]"
          : "max-h-[88dvh] max-w-md"
      }`}
    >
      <div className={`flex ${isOrderVariant ? "max-h-[92dvh]" : "max-h-[88dvh]"} flex-col`}>
        <div
          className={`flex shrink-0 items-center justify-between gap-3 bg-bordo ${
            isOrderVariant ? "px-5 pb-1 pt-4 desk:px-8 desk:pt-7" : "px-5 py-3"
          } ${
            withHeaderWave ? "" : "border-b-2 border-ink"
          }`}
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
            onClick={() => ref.current?.close()}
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
      </div>
    </dialog>,
    document.body,
  );
}
