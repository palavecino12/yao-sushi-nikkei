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
  src?: string; // imagen ya cargada que se ve en el origen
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
  /** Ya montado y casi invisible, esperando para arrancar. */
  paused?: boolean;
};

/** Punto de una curva de Bézier cuadrática. */
function quadratic(a: number, control: number, b: number, t: number) {
  const inverse = 1 - t;
  return inverse * inverse * a + 2 * inverse * t * control + t * t * b;
}

/** Interpola linealmente entre fotogramas `[progreso, valor]`. */
function piecewise(t: number, frames: readonly (readonly [number, number])[]) {
  for (let index = 1; index < frames.length; index += 1) {
    const [fromT, fromValue] = frames[index - 1];
    const [toT, toValue] = frames[index];
    if (t <= toT) {
      const local = toT === fromT ? 1 : (t - fromT) / (toT - fromT);
      return fromValue + (toValue - fromValue) * local;
    }
  }
  return frames[frames.length - 1][1];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

// Inclinación máxima del vuelo: se nota, pero no da vuelta la foto.
const MAX_TILT = 7;

/** Inclinación leve siguiendo la dirección del recorrido. */
function tiltFor(dx: number, dy: number) {
  const direction = dx >= 0 ? 1 : -1;
  const slope = Math.atan2(dy, Math.abs(dx)) * (180 / Math.PI);
  return clamp(slope * 0.35 * direction, -MAX_TILT, MAX_TILT);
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
  paused,
}: FlyingToCartProps) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <FlyingToCartView
      paused={paused}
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
  paused = false,
}: FlyingToCartProps) {
  const fromX = from.x - from.width / 2;
  const fromY = from.y - from.height / 2;
  const toX = to.x - from.width / 2;
  const toY = to.y - from.height / 2;

  const distance = Math.hypot(toX - fromX, toY - fromY);
  // Saltito sutil: arco suave y elevación acotada para no exagerar el recorrido.
  const lift = Math.min(40, Math.max(22, distance * 0.08));
  const controlX = (fromX + toX) / 2;
  const controlY = (fromY + toY) / 2 - lift * 2;

  const duration = Math.min(0.75, Math.max(0.55, 0.48 + distance / 1800));
  // Tamaño final: entra en la bolsa del header como un ícono chico.
  const longestSide = Math.max(from.width, from.height);
  const targetScale = Math.max(0.08, Math.min(0.22, 42 / longestSide));

  const progress = useMotionValue(0);
  const x = useTransform(progress, (t) => quadratic(fromX, controlX, toX, t));
  const y = useTransform(progress, (t) => quadratic(fromY, controlY, toY, t));

  // Achique base: se mantiene grande al principio y recién se reduce al final.
  const baseScale = (t: number) =>
    piecewise(t, [
      [0, 1],
      [0.35, 0.9],
      [1, targetScale],
    ]);
  // Micro estirón al despegar y compresión al llegar a la bolsa.
  const bulge = (t: number) =>
    piecewise(t, [
      [0, 1],
      [0.12, 1.035],
      [0.3, 1],
      [0.86, 1],
      [0.95, 0.965],
      [1, 1],
    ]);
  const scaleX = useTransform(progress, (t) => baseScale(t) / bulge(t));
  const scaleY = useTransform(progress, (t) => baseScale(t) * bulge(t));

  // Se inclina apenas al salir, acompaña la curva y vuelve derecho al llegar.
  const startTilt = tiltFor(controlX - fromX, controlY - fromY);
  const endTilt = tiltFor(toX - controlX, toY - controlY);
  const rotate = useTransform(
    progress,
    [0, 0.22, 0.72, 1],
    [0, startTilt, endTilt, 0],
  );

  const opacity = useTransform(progress, [0, 0.85, 1], [1, 1, 0]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    progress.set(0);
    if (paused) return;
    const controls = animate(progress, 1, {
      duration,
      ease: EASE,
      onComplete: () => onCompleteRef.current(),
    });
    return () => controls.stop();
  }, [duration, paused, progress]);

  return (
    // 0.01 y no 0: así el navegador ya dibuja las imágenes antes de mostrarlas.
    <div style={paused ? { opacity: 0.01 } : undefined}>
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        scaleX,
        scaleY,
        rotate,
        opacity,
        width: from.width,
        height: from.height,
        transformOrigin: "center center",
      }}
      className={`pointer-events-none fixed left-0 top-0 z-[100] will-change-transform ${className}`}
    >
      {children}
    </motion.div>
    </div>
  );
}
