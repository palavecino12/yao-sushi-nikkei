"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { weekdayNames, type Weekday } from "@/data/promos";
import { PromoList } from "./PromoList";

type PromoButtonProps = {
  day: Weekday;
};

/** Pastilla chica junto al precio: "Promo sábado ›". Al tocarla se abren todas las promos. */
export function PromoButton({ day }: PromoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-bordo/35 bg-blush px-3 py-1.5 font-display text-[clamp(0.9rem,5vw,1.375rem)] leading-none text-bordo shadow-none active:scale-[0.98] short:min-h-7 short:px-2.5 short:py-0.5 max-[22rem]:px-2 desk:text-2xl desklow:text-lg"
      >
        Promo {weekdayNames[day]} ›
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
