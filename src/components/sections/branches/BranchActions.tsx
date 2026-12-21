"use client";

import Link from "next/link";
import { PinIcon, TakeawayBagIcon } from "@/components/ui/Icons";
import type { Branch } from "@/data/branches";
import { useOrder } from "@/components/order/OrderProvider";

type BranchActionsProps = {
  branch: Branch;
  onOpenMap: () => void;
  isMapOpen: boolean;
};

/** Acción principal de la sucursal; el mapa se abre desde su propio marco. */
export function BranchActions({ branch, onOpenMap, isMapOpen }: BranchActionsProps) {
  const { setBranchSlug } = useOrder();

  return (
    <div className="relative z-10 mt-5 flex flex-col items-center gap-3 px-2 md:col-span-2 md:flex-row md:justify-center">
      <div className="flex w-full max-w-xs flex-col items-center gap-2">
        <Link
          href="/#menu"
          onClick={() => setBranchSlug(branch.slug)}
          className="button-pill w-full"
        >
          <TakeawayBagIcon className="size-6 shrink-0" />
          Hacer pedido aquí
        </Link>
      </div>
      {!isMapOpen && (
        <button
          type="button"
          onClick={onOpenMap}
          className="button-pill-ink w-full max-w-xs"
        >
          <PinIcon className="h-6 w-5 shrink-0 text-sol" />
          Ver mapa
        </button>
      )}
    </div>
  );
}
