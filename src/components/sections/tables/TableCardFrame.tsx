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
import { TABLE_MOTION } from "./tableMotion";

type TableCardFrameProps = {
  index: number;
  progress: MotionValue<number>; // índice fraccional continuo del carrusel
  isActive: boolean;
  onSelect: () => void;
  onActivate?: () => void;
  shape: string;
  heightPercent: number; // alto relativo de la tabla dentro de la tarjeta (0 a 1)
  layoutId?: string;
  /** Vuelve del armado: arranca acostada (90°) y se endereza en su lugar. */
  returnFromHorizontal?: boolean;
  /** Id del producto para medir desde dónde arranca el vuelo al carrito. */
  productImageId?: string;
  /** Identifica la tabla visible para animar el retorno fuera de los recortes. */
  cardId?: number;
  /** Oculta la tarjeta destino mientras llega la copia animada del armado. */
  hiddenDuringReturn?: boolean;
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
  productImageId,
  cardId,
  hiddenDuringReturn = false,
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

  // Al volver del armado la tabla arranca acostada (90°) y se endereza mientras
  // el morph compartido la lleva a su lugar en el carrusel. El valor se
  // reinicia a 0 cuando termina el retorno o el efecto se limpia, para que
  // ninguna interrupción pueda dejar una tabla inclinada.
  const returnRotate = useMotionValue(
    returnFromHorizontal && !reduceMotion ? 90 : 0,
  );

  useEffect(() => {
    if (!returnFromHorizontal || reduceMotion) return;
    returnRotate.set(90);
    const controls = animate(returnRotate, 0, {
      duration: TABLE_MOTION.cancelMorphS,
      ease: TABLE_MOTION.ease,
    });
    return () => controls.stop();
  }, [reduceMotion, returnFromHorizontal, returnRotate]);

  useEffect(() => {
    if (returnFromHorizontal && !reduceMotion) return;
    returnRotate.set(0);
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
      className={`flex h-[min(38svh,23rem,100svh-28.75rem)] w-full items-end justify-center short:h-[min(32svh,19rem)] desk:h-[min(66svh,40rem)] ${
        isActive && !onActivate ? "" : "cursor-pointer"
      }`}
    >
      <motion.div
        layoutId={layoutId}
        data-product-image={productImageId}
        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                layout: {
                  duration: TABLE_MOTION.cancelMorphS,
                  ease: TABLE_MOTION.ease,
                },
              }
        }
        style={{
          height: `${heightPercent * 100}%`,
          scale,
          opacity: hiddenDuringReturn ? 0 : opacity,
          rotate,
          transformOrigin: "center bottom",
        }}
        data-table-card={cardId}
        // `will-change`: cada tabla es una capa propia. Sin esto, cada frame del
        // deslizamiento volvía a pintar la foto, la sombra y los contornos.
        className={`relative shrink-0 overflow-hidden rounded-xl shadow-xl shadow-black/40 will-change-transform ${shape}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
