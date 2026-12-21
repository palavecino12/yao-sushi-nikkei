"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import type { PokeIngredient } from "@/data/poke";

type PokeOrbitItemProps = {
  ingredient: PokeIngredient;
  index: number;
  total: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel vertical
  rx: MotionValue<number>; // radio horizontal de la órbita (hasta el centro de pantalla)
  ry: MotionValue<number>; // radio vertical de la órbita
  isActive: boolean;
};

export function PokeOrbitItem({
  ingredient,
  index,
  total,
  progress,
  rx,
  ry,
  isActive,
}: PokeOrbitItemProps) {
  const reduceMotion = useReducedMotion();
  const step = (Math.PI * 2) / total;

  /*
   * `delta` es la distancia en "ingredientes" entre este ítem y el foco,
   * plegada al círculo para que el primero y el último sean vecinos.
   * Se deriva del progreso del scroller sin volver a renderizar React.
   */
  const delta = useTransform(progress, (value) => wrapDelta(index - value, total));
  const angle = useTransform(delta, (value) => value * step);

  const x = useTransform(() => Math.cos(angle.get()) * rx.get());
  const y = useTransform(() => Math.sin(angle.get()) * ry.get());

  // El activo queda grande y nítido; los vecinos se achican, se opacan y se
  // inclinan apenas; los que pasan el semicírculo izquierdo desaparecen.
  const opacity = useTransform(delta, (value) => {
    const distance = Math.abs(value);
    if (distance >= 1.4) return 0;
    if (distance <= 0.5) return 1 - (distance / 0.5) * 0.15;
    return 0.85 - ((distance - 0.5) / 0.9) * 0.85;
  });
  const scale = useTransform(delta, (value) => {
    if (reduceMotion) return 1;
    return 1 - Math.min(Math.abs(value), 1.4) * 0.16;
  });
  const rotate = useTransform(delta, (value) => (reduceMotion ? 0 : value * 4));

  return (
    <motion.div
      style={{ x, y, scale, opacity, rotate }}
      className={`pointer-events-none absolute left-0 top-1/2 ml-[calc(var(--ingredient-size)/-2)] mt-[calc(var(--ingredient-size)/-2)] size-(--ingredient-size) ${isActive ? "z-20" : "z-10"}`}
    >
      {/* Sombra de contacto suave debajo del ingrediente. */}
      <div
        aria-hidden
        className="absolute bottom-[15%] left-1/2 h-[7%] w-[56%] -translate-x-1/2 rounded-[50%] bg-ink/35 blur-sm"
      />
      <Image
        src={ingredient.image}
        alt={ingredient.name}
        fill
        sizes="(min-width: 1024px) 176px, 34vw"
        draggable={false}
        className="z-10 scale-[1.3] object-contain [filter:drop-shadow(0_8px_4px_rgba(18,13,12,0.42))_drop-shadow(0_18px_14px_rgba(18,13,12,0.3))]"
      />
    </motion.div>
  );
}

/** Lleva una diferencia de índices al rango [-total/2, total/2). */
function wrapDelta(delta: number, total: number) {
  const half = total / 2;
  return ((((delta + half) % total) + total) % total) - half;
}
