"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import type { SushiTable } from "@/data/tables";

type TableCardProps = {
  table: SushiTable;
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
};

export function TableCard({
  table,
  index,
  progress,
  isActive,
  onSelect,
}: TableCardProps) {
  const reduceMotion = useReducedMotion();

  /*
   * `offset` mide qué tan lejos del centro está esta tabla, en "tablas":
   * 0 = es la protagonista, -1 / 1 = la vecina de cada lado.
   * Se deriva del progreso del carrusel sin volver a renderizar React.
   */
  const offset = useTransform(progress, (value) => value - index);

  // Vecinas más chicas, transparentes e inclinadas; al acercarse al centro
  // crecen, se opacan y se enderezan de forma progresiva.
  const depth = reduceMotion ? 0 : 1;
  const scale = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    1 - 0.18 * depth,
    1 - 0.07 * depth,
    1,
    1 - 0.07 * depth,
    1 - 0.18 * depth,
  ]);
  const opacity = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [0.6, 0.82, 1, 0.82, 0.6]);

  // Las tablas vecinas se inclinan con la esquina superior hacia el centro y
  // se enderezan de forma progresiva al llegar al medio.
  const rotate = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    12 * depth,
    6 * depth,
    0,
    -6 * depth,
    -12 * depth,
  ]);

  // La tabla de 15 es más angosta que las demás.
  const shape = table.pieces === 15 ? "aspect-[48/100]" : "aspect-[63/100]";

  return (
    <div
      onClick={isActive ? undefined : onSelect}
      className={`flex h-[min(41svh,23rem)] w-fit items-end justify-center sm:w-full ${isActive ? "" : "cursor-pointer"}`}
    >
      {/* Las fotos tienen mucho margen: la caja recorta a la forma de la tabla. */}
      <motion.div
        style={{
          height: `${table.photoScale * 100}%`,
          scale,
          opacity,
          rotate,
          transformOrigin: "center bottom",
        }}
        className={`relative shrink-0 overflow-hidden rounded-xl shadow-xl shadow-black/40 ${shape}`}
      >
        <Image
          src={table.image}
          alt={`Tabla de ${table.pieces} piezas`}
          fill
          sizes="(min-width: 1024px) 260px, 62vw"
          draggable={false}
          className="scale-[1.26] object-cover"
        />
      </motion.div>
    </div>
  );
}
