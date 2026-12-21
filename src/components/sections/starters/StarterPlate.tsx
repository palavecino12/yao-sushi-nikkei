"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import type { Starter } from "@/data/starters";

type StarterPlateProps = {
  starter: Starter;
  index: number;
  total: number;
  progress: MotionValue<number>; // índice fraccional del plato que está en el foco
  rotation: MotionValue<number>; // giro de la capa de la mesa, en grados
  plateSize: number; // diámetro del plato protagonista, en píxeles
  sideScale: number; // escala de los platos que no están en el foco
  /** Radio de la órbita de los platos alrededor del centro de la mesa. */
  orbitRadius: number;
  /** Radio de la mesa: origen de coordenadas dentro de la capa giratoria. */
  tableRadius: number;
  /** Grados que separan a cada plato del siguiente. */
  angleStep: number;
};

export function StarterPlate({
  starter,
  index,
  total,
  progress,
  rotation,
  plateSize,
  sideScale,
  orbitRadius,
  tableRadius,
  angleStep,
}: StarterPlateProps) {
  // Posición fija sobre la mesa: el plato 0 arranca arriba del todo y los
  // demás se reparten alrededor del anillo. Al rotar la capa, todos giran.
  const baseAngle = ((-90 + index * angleStep) * Math.PI) / 180;
  const centerX = tableRadius + Math.cos(baseAngle) * orbitRadius;
  const centerY = tableRadius + Math.sin(baseAngle) * orbitRadius;

  /*
   * `distance` mide cuántos pasos separan a este plato del foco, dando la
   * vuelta por el anillo (los cinco platos están sobre la misma mesa).
   */
  const distance = useTransform(progress, (value) => {
    const raw = value - index;
    const wrapped = raw - total * Math.round(raw / total);
    return Math.abs(wrapped);
  });

  const scale = useTransform(distance, (value) =>
    value >= 1 ? sideScale : 1 - (1 - sideScale) * value,
  );

  // El plato activo queda siempre por delante del resto.
  const zIndex = useTransform(distance, (value) => (value < 0.5 ? 20 : 10));

  // La capa gira con la mesa; el plato se contrarrota para que la comida
  // quede siempre derecha mientras recorre la órbita.
  const counterRotation = useTransform(rotation, (value) => -value);

  return (
    /*
     * El z-index va en el contenedor externo: los estilos de transformación
     * crean stacking context y el plato activo queda por delante.
     */
    <motion.div
      data-starter-index={index}
      style={{
        zIndex,
        left: centerX,
        top: centerY,
        width: plateSize,
        height: plateSize,
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{ scale, rotate: counterRotation }}
        className="relative size-full rounded-full shadow-[0_6px_5px_rgba(18,13,12,0.28),0_18px_24px_rgba(18,13,12,0.38)]"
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
            sizes={`${Math.ceil(plateSize)}px`}
            draggable={false}
            className="pointer-events-none select-none object-contain"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
