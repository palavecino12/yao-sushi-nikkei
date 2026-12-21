"use client";

import Link from "next/link";
import { LinkIcon, PinIcon } from "@/components/ui/Icons";
import type { Branch } from "@/data/branches";
import { useOrder } from "@/components/order/OrderProvider";

type BranchActionsProps = {
  branch: Branch;
};

/**
 * Las dos acciones de cada sucursal. La pastilla clara va "a caballo" del borde inferior
 * de la tarjeta (margen negativo), igual que el "reserva ahora" de las historias.
 */
export function BranchActions({ branch }: BranchActionsProps) {
  const { setBranchSlug } = useOrder();

  return (
    <div className="relative z-10 -mt-6 flex flex-col items-center gap-3 px-2 md:flex-row md:items-start md:justify-center md:gap-5">
      <div className="flex w-full max-w-xs flex-col items-center gap-2 md:w-auto">
        <Link
          href="/#menu"
          onClick={() => setBranchSlug(branch.slug)}
          className="button-pill w-full"
        >
          <LinkIcon className="size-5 shrink-0 text-sol" />
          Hacer pedido aquí
        </Link>
      </div>

      <a
        href={branch.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="button-pill-ink w-full max-w-xs md:w-auto"
      >
        <PinIcon className="h-5 w-4 shrink-0 text-sol" />
        Ver en Maps
      </a>
    </div>
  );
}
