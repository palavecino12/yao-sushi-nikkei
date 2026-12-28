"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { useWeekday } from "@/lib/useWeekday";
import { PromoList } from "./PromoList";

type PromosMenuButtonProps = {
  /** El índice del menú le pasa el mismo estilo que a sus otras opciones. */
  className: string;
  children: React.ReactNode;
};

/** "Promos diarias" en el inicio del menú: abre la cartita con todos los precios. */
export function PromosMenuButton({ className, children }: PromosMenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const day = useWeekday();

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        className={`cursor-pointer ${className}`}
      >
        {children}
      </button>
      <Sheet
        title="Promos diarias"
        onClose={() => setIsOpen(false)}
        withHeaderWave
        animation="order"
        open={isOpen}
      >
        <PromoList day={day} />
      </Sheet>
    </>
  );
}
