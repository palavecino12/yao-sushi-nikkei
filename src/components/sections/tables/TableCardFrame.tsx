"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

type TableCardFrameProps = {
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
  onActivate?: () => void;
  shape: string;
  heightPercent: number; // alto relativo de la tabla dentro de la tarjeta (0 a 1)
  layoutId?: string;
  returnFromHorizontal?: boolean; // vuelve del armado: rota y baja a la vez
  contentKey?: string; // al cambiar, el contenido (combinada / vacía) hace crossfade
  /** Id del producto para medir desde dónde arranca el vuelo al carrito. */
  productImageId?: string;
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
  onActivate,
  shape,
  heightPercent,
  layoutId,
  returnFromHorizontal = false,
  contentKey,
  productImageId,
  children,
}: TableCardFrameProps) {
  const reduceMotion = useReducedMotion();
  const pressRef = useRef<{ x: number; y: number; scrollLeft: number } | null>(null);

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
  const neighborRotate = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    12 * depth,
    6 * depth,
    0,
    -6 * depth,
    -12 * depth,
  ]);

  // Al volver del armado la tabla arranca horizontal (90°) y se endereza
  // mientras la animación compartida la baja hasta su lugar en el carrusel.
  const returnRotate = useMotionValue(returnFromHorizontal && !reduceMotion ? 90 : 0);
  useEffect(() => {
    if (!returnFromHorizontal || reduceMotion) return;
    const controls = animate(returnRotate, 0, {
      duration: 0.55,
      ease: EASE,
    });
    return () => controls.stop();
  }, [reduceMotion, returnFromHorizontal, returnRotate]);

  const rotate = useTransform(
    [neighborRotate, returnRotate],
    ([neighbor, comeback]) => (neighbor as number) + (comeback as number),
  );

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const scroller = event.currentTarget.closest<HTMLElement>("[data-carousel-scroller]");
    pressRef.current = {
      x: event.clientX,
      y: event.clientY,
      scrollLeft: scroller?.scrollLeft ?? 0,
    };
  }

  // Se actúa recién al soltar y solo si fue un toque, no un arrastre del carrusel.
  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press) return;

    const scroller = event.currentTarget.closest<HTMLElement>("[data-carousel-scroller]");
    const scrollDelta = Math.abs((scroller?.scrollLeft ?? 0) - press.scrollLeft);
    const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    if (distance > 10 || scrollDelta > 6) return;

    if (isActive) {
      onActivate?.();
    } else {
      onSelect();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (isActive) {
      onActivate?.();
    } else {
      onSelect();
    }
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pressRef.current = null;
      }}
      onKeyDown={handleKeyDown}
      role={onActivate ? "button" : undefined}
      tabIndex={onActivate ? (isActive ? 0 : -1) : undefined}
      aria-label={onActivate && isActive ? "Armar esta tabla" : undefined}
      className={`flex h-[min(38svh,23rem,100svh-28.75rem)] w-fit items-end justify-center short:h-[min(32svh,19rem)] sm:w-full desk:h-[min(66svh,40rem)] ${
        isActive && !onActivate ? "" : "cursor-pointer"
      }`}
    >
      <motion.div
        layoutId={layoutId}
        data-product-image={productImageId}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { layout: { duration: 0.55, ease: EASE } }
        }
        style={{
          height: `${heightPercent * 100}%`,
          scale,
          opacity,
          rotate,
          transformOrigin: "center bottom",
        }}
        className={`relative shrink-0 overflow-hidden rounded-xl shadow-xl shadow-black/40 ${shape}`}
      >
        {contentKey ? (
          <motion.div
            key={contentKey}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.28, ease: EASE }}
            className="absolute inset-0"
          >
            {children}
          </motion.div>
        ) : (
          children
        )}
      </motion.div>
    </div>
  );
}
