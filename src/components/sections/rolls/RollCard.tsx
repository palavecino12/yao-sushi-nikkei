"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import type { Roll } from "@/data/rolls";

export const ROLL_IMAGE_SIZES = "(min-width: 1024px) 700px, 68vw";
export const ROLL_IMAGE_QUALITY = 90;

type RollCardProps = {
  roll: Roll;
  index: number;
  image: string;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
  loading: "eager" | "lazy";
};

export function RollCard({
  roll,
  index,
  image,
  progress,
  isActive,
  onSelect,
  loading,
}: RollCardProps) {
  const reduceMotion = useReducedMotion();

  /*
   * `offset` mide qué tan lejos del centro está este roll, en "tarjetas":
   * 0 = es el protagonista, -1 / 1 = el vecino de cada lado.
   * Se deriva del progreso del carrusel sin volver a renderizar React.
   */
  const offset = useTransform(progress, (value) => value - index);

  // Los vecinos se ven más chicos, transparentes e inclinados; al acercarse
  // al centro crecen, se opacan y se enderezan de forma progresiva.
  const depth = reduceMotion ? 0 : 1;
  const scale = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    1 - 0.32 * depth,
    1 - 0.14 * depth,
    1,
    1 - 0.14 * depth,
    1 - 0.32 * depth,
  ]);
  const opacity = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [0.6, 0.82, 1, 0.82, 0.6]);

  // Los vecinos se inclinan con la base hacia el centro y se enderezan de
  // forma progresiva al llegar al medio.
  const rotate = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    16 * depth,
    8 * depth,
    0,
    -8 * depth,
    -16 * depth,
  ]);

  // En reposo la tarjeta activa queda centrada y las vecinas se desfasan un
  // poco hacia arriba o abajo, alternadas, para formar el abanico cruzado.
  const stagger = isActive
    ? "translate-y-0"
    : index % 2 === 0
      ? "-translate-y-3 sm:-translate-y-4"
      : "translate-y-3 sm:translate-y-4";

  return (
    <div
      onClick={isActive ? undefined : onSelect}
      className={`relative flex w-full items-center justify-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out ${stagger} ${isActive ? "z-20" : "z-0"} ${isActive ? "" : "cursor-pointer"}`}
    >
      <motion.div
        style={{
          scale,
          opacity,
          rotate,
          transformOrigin: "center bottom",
        }}
        className="relative aspect-square w-full shrink-0 moving-layer"
      >
        {/* Sombra de contacto debajo del roll, suave y sin recortar la imagen. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[15%] left-1/2 h-[7%] w-[58%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-md"
        />
        <Image
          src={image}
          alt={`Roll ${roll.name}`}
          fill
          sizes={ROLL_IMAGE_SIZES}
          quality={ROLL_IMAGE_QUALITY}
          loading={loading}
          decoding="sync"
          draggable={false}
          className="mobile-light-photo z-10 scale-[1.35] object-contain drop-shadow-[0_16px_12px_rgba(18,13,12,0.3)]"
        />
      </motion.div>
    </div>
  );
}
