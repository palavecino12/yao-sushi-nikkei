"use client";

import type { MotionValue } from "motion/react";
import Image from "next/image";
import type { SushiTable } from "@/data/tables";
import { TableCardFrame } from "./TableCardFrame";

type TableCardProps = {
  table: SushiTable;
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
  contentKey?: string;
};

export function TableCard({
  table,
  index,
  progress,
  isActive,
  onSelect,
  contentKey,
}: TableCardProps) {
  // La tabla de 15 es más angosta que las demás.
  const shape = table.pieces === 15 ? "aspect-[48/100]" : "aspect-[63/100]";

  return (
    <TableCardFrame
      index={index}
      progress={progress}
      isActive={isActive}
      onSelect={onSelect}
      shape={shape}
      heightPercent={table.photoScale}
      contentKey={contentKey}
      productImageId={isActive ? `table-daily-${table.pieces}` : undefined}
    >
      {/* Las fotos tienen mucho margen: la caja recorta a la forma de la tabla. */}
      <Image
        src={table.image}
        alt={`Tabla de ${table.pieces} piezas`}
        fill
        sizes="(min-width: 1024px) 820px, 68vw"
        quality={90}
        draggable={false}
        className="scale-[1.26] object-cover"
      />
    </TableCardFrame>
  );
}
