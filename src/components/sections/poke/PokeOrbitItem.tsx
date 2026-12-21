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

  // Halo cálido: más fuerte en el activo y se apaga hacia los vecinos, como si
  // una luz lo iluminara desde atrás. Solo anima opacidad y escala.
  const glowOpacity = useTransform(delta, (value) => {
    const distance = Math.abs(value);
    if (distance >= 1.25) return 0;
    return (1 - distance / 1.25) * 0.6;
  });
  const glowScale = useTransform(delta, (value) => {
    if (reduceMotion) return 1;
    return 0.72 + (1 - Math.min(Math.abs(value), 1.25) / 1.25) * 0.38;
  });

  return (
    <motion.div
      style={{ x, y, scale, opacity, rotate }}
      className={`pointer-events-none absolute left-0 top-1/2 ml-[calc(var(--ingredient-size)/-2)] mt-[calc(var(--ingredient-size)/-2)] size-(--ingredient-size) ${isActive ? "z-20" : "z-10"}`}
    >
      {/* Halo detrás del ingrediente: lo ilumina y lo separa del bordó. */}
      <motion.div
        aria-hidden
        style={{ opacity: glowOpacity, scale: glowScale }}
        className="absolute inset-[-6%] rounded-full bg-[radial-gradient(circle,rgba(244,223,224,0.4)_0%,rgba(227,34,39,0.26)_45%,rgba(227,34,39,0)_70%)]"
      />
      {/* Sombra de contacto corta y rojiza, con la luz viniendo de arriba. */}
      <div
        aria-hidden
        className="absolute bottom-[12%] left-1/2 h-[8%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[#3a0002]/70 blur-md"
      />
      <Image
        src={ingredient.image}
        alt={ingredient.name}
        fill
        sizes="(min-width: 1024px) 176px, 34vw"
        draggable={false}
        className="mobile-light-photo z-10 scale-[1.7] object-contain [filter:contrast(1.06)_saturate(1.1)_drop-shadow(2px_7px_4px_rgba(40,0,2,0.55))_drop-shadow(0_18px_14px_rgba(24,2,4,0.45))]"
      />
    </motion.div>
  );
}

/** Lleva una diferencia de índices al rango [-total/2, total/2). */
function wrapDelta(delta: number, total: number) {
  const half = total / 2;
  return ((((delta + half) % total) + total) % total) - half;
}
