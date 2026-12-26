"use client";

import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import type { Starter } from "@/data/starters";

type StarterPlateProps = {
  starter: Starter;
  index: number;
  total: number;
  isActive: boolean;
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
  isActive,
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

  const reduceMotion = useReducedMotion();

  // Halo cálido detrás del plato activo, como en Yao Poke: se apaga hacia los
  // vecinos. Solo anima opacidad y escala.
  const glowOpacity = useTransform(distance, (value) => {
    if (value >= 1) return 0;
    return (1 - value) * 0.6;
  });
  const glowScale = useTransform(distance, (value) => {
    if (reduceMotion) return 1;
    return 0.78 + (1 - Math.min(value, 1)) * 0.32;
  });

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
        className="moving-layer relative size-full"
      >
        {/* Halo cálido: da luz al plato activo y lo separa de la mesa. */}
        <motion.div
          aria-hidden
          style={{ opacity: glowOpacity, scale: glowScale }}
          className="absolute inset-[-8%] moving-layer rounded-full bg-[radial-gradient(circle,rgba(255,244,228,0.55)_0%,rgba(244,223,224,0.32)_42%,rgba(244,223,224,0)_70%)]"
        />
        {/* Sombra del plato en capas: contacto corta + ambiente amplia. */}
        <div
          aria-hidden
          className="absolute inset-[3%] rounded-full shadow-[0_4px_4px_rgba(40,16,8,0.32),0_14px_18px_rgba(40,16,8,0.3),0_28px_34px_rgba(40,16,8,0.2)]"
        />
        <div
          data-product-image={
            isActive ? `starter-${starter.name}` : undefined
          }
          className="absolute z-10"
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
            // La foto se dibuja más ancha que el plato (tiene margen transparente):
            // pedir el ancho real evita que Next entregue un archivo chico y borroso.
            sizes={`${Math.ceil((plateSize * starter.plate.width) / 100)}px`}
            quality={90}
            draggable={false}
            className="mobile-light-photo pointer-events-none select-none object-contain [filter:contrast(1.06)_saturate(1.1)]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
