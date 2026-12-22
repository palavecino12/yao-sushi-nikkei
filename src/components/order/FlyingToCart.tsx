"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Ease-in-out suave: el producto arranca despacio, acompaña el recorrido y frena
// al llegar a la bolsa.
const EASE = [0.4, 0, 0.2, 1] as const;

export type FlightOrigin = {
  x: number; // centro
  y: number; // centro
  width: number;
  height: number;
};

export type FlightTarget = {
  x: number; // centro
  y: number; // centro
};

type FlyingToCartProps = {
  from: FlightOrigin;
  to: FlightTarget;
  onComplete: () => void;
  className?: string;
  children: ReactNode;
};

/** Punto de una curva de Bézier cuadrática. */
function quadratic(a: number, control: number, b: number, t: number) {
  const inverse = 1 - t;
  return inverse * inverse * a + 2 * inverse * t * control + t * t * b;
}

/**
 * Capa fija fuera del árbol de la página (en `body`) que lleva un producto o
 * una tabla hasta la bolsa del header. El contenido se encoge a lo largo del
 * recorrido y se desvanece recién sobre la bolsa.
 */
export function FlyingToCart({
  from,
  to,
  onComplete,
  className = "",
  children,
}: FlyingToCartProps) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <FlyingToCartView
      from={from}
      to={to}
      onComplete={onComplete}
      className={className}
    >
      {children}
    </FlyingToCartView>,
    document.body,
  );
}

function FlyingToCartView({
  from,
  to,
  onComplete,
  className,
  children,
}: FlyingToCartProps) {
  const fromX = from.x - from.width / 2;
  const fromY = from.y - from.height / 2;
  const toX = to.x - from.width / 2;
  const toY = to.y - from.height / 2;

  const distance = Math.hypot(toX - fromX, toY - fromY);
  // Curva apenas inclinada: un desplazamiento suave más que un salto.
  const lift = Math.min(30, Math.max(10, distance * 0.06));
  const controlX = (fromX + toX) / 2;
  const controlY = (fromY + toY) / 2 - lift * 2;

  const duration = Math.min(0.75, Math.max(0.55, 0.48 + distance / 1800));
  // Tamaño final: entra en la bolsa del header como un ícono chico.
  const longestSide = Math.max(from.width, from.height);
  const targetScale = Math.max(0.08, Math.min(0.22, 34 / longestSide));

  const progress = useMotionValue(0);
  const x = useTransform(progress, (t) => quadratic(fromX, controlX, toX, t));
  const y = useTransform(progress, (t) => quadratic(fromY, controlY, toY, t));
  // Se mantiene grande al principio y recién se achica hacia el final.
  const scale = useTransform(progress, [0, 0.35, 1], [1, 0.9, targetScale]);
  const opacity = useTransform(progress, [0, 0.85, 1], [1, 1, 0]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    progress.set(0);
    const controls = animate(progress, 1, {
      duration,
      ease: EASE,
      onComplete: () => onCompleteRef.current(),
    });
    return () => controls.stop();
  }, [duration, progress]);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        scale,
        opacity,
        width: from.width,
        height: from.height,
        transformOrigin: "center center",
      }}
      className={`pointer-events-none fixed left-0 top-0 z-[100] will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
