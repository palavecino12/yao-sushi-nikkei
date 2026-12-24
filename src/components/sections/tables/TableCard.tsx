"use client";

import { motion, useReducedMotion, type MotionValue } from "motion/react";
import Image from "next/image";
import { memo, type ReactNode } from "react";
import type { SushiTable } from "@/data/tables";
import { TableBoard } from "./TableBoard";
import { TableCardFrame } from "./TableCardFrame";

export const TABLE_PHOTO_SIZES = "(min-width: 1024px) 820px, 68vw";
export const TABLE_PHOTO_QUALITY = 90;

const FADE_SECONDS = 0.28;

type TableCardProps = {
  table: SushiTable;
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  variant: "daily" | "custom";
  isActive: boolean;
  onSelect: (index: number) => void;
  onActivate?: (pieces: number) => void;
  layoutId?: string;
  returnFromHorizontal?: boolean;
  hiddenDuringReturn?: boolean;
  filled?: Record<number, string>;
  loading: "eager" | "lazy";
};

/**
 * Tarjeta del carrusel, la misma para los dos modos: la foto combinada y la tabla
 * vacía quedan montadas y al cambiar de modo solo se cruza cuál se ve.
 * `memo`: al deslizar solo se vuelven a renderizar las tablas que cambian.
 */
export const TableCard = memo(function TableCard({
  table,
  index,
  progress,
  variant,
  isActive,
  onSelect,
  onActivate,
  layoutId,
  returnFromHorizontal,
  hiddenDuringReturn,
  filled,
  loading,
}: TableCardProps) {
  const isCustom = variant === "custom";
  // La tabla de 15 es más angosta que las demás.
  const shape = table.pieces === 15 ? "aspect-[48/100]" : "aspect-[63/100]";

  return (
    <TableCardFrame
      index={index}
      progress={progress}
      isActive={isActive}
      onSelect={() => onSelect(index)}
      onActivate={onActivate ? () => onActivate(table.pieces) : undefined}
      shape={shape}
      heightPercent={table.photoScale}
      layoutId={layoutId}
      returnFromHorizontal={returnFromHorizontal}
      productImageId={!isCustom && isActive ? `table-daily-${table.pieces}` : undefined}
      cardId={table.pieces}
      hiddenDuringReturn={hiddenDuringReturn}
      >
      {/* La foto va primero: el vuelo al carrito toma el primer <img> de la tarjeta. */}
      <Layer isVisible={!isCustom}>
        {/* Las fotos tienen mucho margen: la caja recorta a la forma de la tabla. */}
        <Image
          src={table.image}
          alt={`Tabla de ${table.pieces} piezas`}
          fill
          sizes={TABLE_PHOTO_SIZES}
          quality={TABLE_PHOTO_QUALITY}
          loading={loading}
          decoding="sync"
          draggable={false}
          className="pointer-events-none scale-[1.26] object-cover"
        />
      </Layer>
      <Layer isVisible={isCustom}>
        <TableBoard
          pieces={table.pieces}
          image={table.emptyImage}
          filled={filled}
          loading={loading}
        />
      </Layer>
    </TableCardFrame>
  );
});

/**
 * Una de las dos caras de la tabla. La que entra aparece encima; la que sale
 * sigue a la vista debajo hasta que termina el fundido, así nunca queda vacío.
 */
function Layer({ isVisible, children }: { isVisible: boolean; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0.15 : FADE_SECONDS;

  return (
    <motion.div
      initial={false}
      animate={
        isVisible
          ? {
              opacity: [0, 1],
              scale: reduceMotion ? 1 : [1.02, 1],
              visibility: "visible",
            }
          : { opacity: 0, visibility: "hidden" }
      }
      transition={
        isVisible
          ? { duration, ease: [0.22, 1, 0.36, 1] }
          : { delay: duration, duration: 0 }
      }
      style={{ zIndex: isVisible ? 1 : 0 }}
      className="absolute inset-0"
    >
      {children}
    </motion.div>
  );
}
