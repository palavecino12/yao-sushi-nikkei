"use client";

import type { MotionValue } from "motion/react";
import type { SushiTable } from "@/data/tables";
import { TableBoard } from "./TableBoard";
import { TableCardFrame } from "./TableCardFrame";

type EmptyTableCardProps = {
  table: SushiTable;
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
};

/** Tarjeta de tabla para armar: misma animación que las combinadas, sin piezas. */
export function EmptyTableCard({
  table,
  index,
  progress,
  isActive,
  onSelect,
}: EmptyTableCardProps) {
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
    >
      <TableBoard pieces={table.pieces} image={table.emptyImage} />
    </TableCardFrame>
  );
}
