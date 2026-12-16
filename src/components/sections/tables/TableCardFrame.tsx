"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { ReactNode } from "react";

type TableCardFrameProps = {
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
  shape: string;
  heightPercent: number; // alto relativo de la tabla dentro de la tarjeta (0 a 1)
  children: ReactNode;
};

/**
 * Marco animado compartido por las tablas combinadas y las que se arman.
 * Mantiene la misma escala, opacidad y giro para las vecinas del carrusel.
 */
export function TableCardFrame({
  index,
  progress,
  isActive,
  onSelect,
  shape,
  heightPercent,
  children,
}: TableCardFrameProps) {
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

  return (
    <div
      onClick={isActive ? undefined : onSelect}
      className={`flex h-[min(41svh,23rem)] w-fit items-end justify-center sm:w-full ${isActive ? "" : "cursor-pointer"}`}
    >
      <motion.div
        style={{
          height: `${heightPercent * 100}%`,
          scale,
          opacity,
          rotate,
          transformOrigin: "center bottom",
        }}
        className={`relative shrink-0 overflow-hidden rounded-xl shadow-xl shadow-black/40 ${shape}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
