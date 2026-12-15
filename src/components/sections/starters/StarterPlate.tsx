"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import type { Starter } from "@/data/starters";

type StarterPlateProps = {
  starter: Starter;
  index: number;
  total: number;
  progress: MotionValue<number>; // índice fraccional del plato que está en el foco
};

/** Radio del anillo de platos, como porcentaje del ancho de la mesa. */
const RING_RADIUS = 30;

/** Tamaño del plato, como porcentaje del ancho de la mesa. */
const PLATE_SIZE = "34%";

export function StarterPlate({ starter, index, total, progress }: StarterPlateProps) {
  const reduceMotion = useReducedMotion();

  /*
   * `offset` mide cuántos platos lo separan del foco, dando la vuelta al anillo:
   * 0 = está en el foco, ±1 = vecino, ±2 = del otro lado de la mesa.
   */
  const offset = useTransform(progress, (value) => {
    const raw = value - index;
    return ((((raw + total / 2) % total) + total) % total) - total / 2;
  });

  const depth = reduceMotion ? 0 : 1;
  const scale = useTransform(offset, [-2.5, -1, 0, 1, 2.5], [
    1 - 0.08 * depth,
    1 - 0.02 * depth,
    1 + 0.08 * depth,
    1 - 0.02 * depth,
    1 - 0.08 * depth,
  ]);
  const opacity = useTransform(offset, [-2.5, -1, 0, 1, 2.5], [
    1 - 0.22 * depth,
    1 - 0.06 * depth,
    1,
    1 - 0.06 * depth,
    1 - 0.22 * depth,
  ]);

  // El primer plato arranca en el foco (las 3 en punto de la mesa).
  const angle = (-index * 360) / total;
  const radians = (angle * Math.PI) / 180;
  // Redondeamos para que el HTML del servidor y el del cliente coincidan.
  const left = (50 + RING_RADIUS * Math.cos(radians)).toFixed(2);
  const top = (50 + RING_RADIUS * Math.sin(radians)).toFixed(2);

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${left}%`, top: `${top}%`, width: PLATE_SIZE, height: PLATE_SIZE }}
    >
      <motion.div
        style={{ scale, opacity }}
        className="relative size-full rounded-full shadow-[0_10px_16px_rgba(0,0,0,0.45)]"
      >
        <div
          className="absolute"
          style={{
            left: `${starter.plate.left}%`,
            top: `${starter.plate.top}%`,
            width: `${starter.plate.width}%`,
            height: `${starter.plate.height}%`,
          }}
        >
          <Image
            src={starter.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, 36vw"
            draggable={false}
            className="pointer-events-none select-none object-contain"
          />
        </div>
      </motion.div>
    </div>
  );
}
