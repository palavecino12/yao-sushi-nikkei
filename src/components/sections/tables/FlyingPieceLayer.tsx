"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";

const EASE = [0.22, 1, 0.36, 1] as const;
// Cajita base del clon (px). Se escala con transform hasta el tamaño del roll
// en el carrusel y luego hasta el tamaño de la pieza en la tabla.
const PIECE_BOX = 200;

export type FlightPoint = {
  x: number;
  y: number;
  size: number;
  rotation: number;
};

export type PieceFlight = {
  id: number;
  kind: "add" | "remove";
  slot: number;
  image: string;
  from: FlightPoint;
  to: FlightPoint;
};

export type RisingPiece = {
  id: number;
  image: string;
  from: FlightPoint;
  to: FlightPoint;
  delay: number;
  duration: number;
};

type FlyingPieceLayerProps = {
  flights: PieceFlight[];
  risingPieces: RisingPiece[];
  onFlightComplete: (id: number) => void;
  onRiseComplete: (id: number) => void;
};

/**
 * Capa fija fuera del árbol de la sección (en `body`) para que la pieza que
 * viaja no la recorte el scroll interno ni la rotación de la tabla.
 */
export function FlyingPieceLayer({
  flights,
  risingPieces,
  onFlightComplete,
  onRiseComplete,
}: FlyingPieceLayerProps) {
  if (
    (flights.length === 0 && risingPieces.length === 0) ||
    typeof document === "undefined"
  ) {
    return null;
  }

  return createPortal(
    <>
      {flights.map((flight) => (
        <FlyingPiece
          key={flight.id}
          flight={flight}
          onComplete={() => onFlightComplete(flight.id)}
        />
      ))}
      {risingPieces.map((piece) => (
        <RisingPieceView
          key={piece.id}
          piece={piece}
          onComplete={() => onRiseComplete(piece.id)}
        />
      ))}
    </>,
    document.body,
  );
}

/**
 * `<img>` a propósito (no `next/image`): recibe el archivo exacto que ya se ve en
 * pantalla, así sale de la caché y la pieza se ve desde el primer frame.
 * Con `next/image` se pedía otra variante y llegaba cuando el vuelo ya terminaba.
 */
function PieceImage({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      draggable={false}
      className="absolute inset-0 size-full object-contain drop-shadow-[0_10px_8px_rgba(18,13,12,0.22)]"
    />
  );
}

/** Punto de una curva de Bézier cuadrática. */
function quadratic(a: number, control: number, b: number, t: number) {
  const inverse = 1 - t;
  return inverse * inverse * a + 2 * inverse * t * control + t * t * b;
}

function FlyingPiece({
  flight,
  onComplete,
}: {
  flight: PieceFlight;
  onComplete: () => void;
}) {
  const fromX = flight.from.x - PIECE_BOX / 2;
  const fromY = flight.from.y - PIECE_BOX / 2;
  const toX = flight.to.x - PIECE_BOX / 2;
  const toY = flight.to.y - PIECE_BOX / 2;

  const fromScale = flight.from.size / PIECE_BOX;
  const toScale = flight.to.size / PIECE_BOX;

  const distance = Math.hypot(toX - fromX, toY - fromY);
  // Curva leve: el punto medio se separa apenas de la línea recta. El punto
  // de control se aleja el doble porque una Bézier cuadrática llega a la mitad
  // de ese desvío.
  const lift = Math.min(45, Math.max(16, distance * 0.1));
  const controlX = (fromX + toX) / 2;
  const controlY = (fromY + toY) / 2 - lift * 2;

  const duration = Math.min(0.55, 0.42 + distance / 3200);

  // Un solo progreso de 0 a 1 con un único easing: el movimiento no tiene
  // paradas ni reinicios a mitad de camino.
  const progress = useMotionValue(0);
  const x = useTransform(progress, (t) =>
    quadratic(fromX, controlX, toX, t),
  );
  const y = useTransform(progress, (t) =>
    quadratic(fromY, controlY, toY, t),
  );
  const scale = useTransform(progress, [0, 1], [fromScale, toScale]);
  const rotate = useTransform(
    progress,
    [0, 1],
    [flight.from.rotation, flight.to.rotation],
  );

  // Evita reiniciar el vuelo si el componente se vuelve a renderizar por
  // otra pieza que arranca o aterriza al mismo tiempo.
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
        rotate,
        width: PIECE_BOX,
        height: PIECE_BOX,
        transformOrigin: "center center",
      }}
      className="pointer-events-none fixed left-0 top-0 z-[100] will-change-transform"
    >
      <PieceImage src={flight.image} />
    </motion.div>
  );
}

/**
 * Pieza que sube y se desvanece al vaciar la tabla. Usa una animación CSS
 * sobre `transform` y `opacity` para que muchas piezas (hasta 100) no carguen
 * el hilo principal con una animación de JavaScript cada una.
 */
function RisingPieceView({
  piece,
  onComplete,
}: {
  piece: RisingPiece;
  onComplete: () => void;
}) {
  const fromX = piece.from.x - PIECE_BOX / 2;
  const fromY = piece.from.y - PIECE_BOX / 2;
  const toX = piece.to.x - PIECE_BOX / 2;
  const toY = piece.to.y - PIECE_BOX / 2;

  const style = {
    width: PIECE_BOX,
    height: PIECE_BOX,
    transformOrigin: "center center",
    animationDuration: `${piece.duration}s`,
    animationDelay: `${piece.delay}s`,
    "--rise-from-x": `${fromX}px`,
    "--rise-from-y": `${fromY}px`,
    "--rise-from-rotate": `${piece.from.rotation}deg`,
    "--rise-from-scale": `${piece.from.size / PIECE_BOX}`,
    "--rise-to-x": `${toX}px`,
    "--rise-to-y": `${toY}px`,
    "--rise-to-rotate": `${piece.to.rotation}deg`,
    "--rise-to-scale": `${piece.to.size / PIECE_BOX}`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={style}
      onAnimationEnd={() => onComplete()}
      className="piece-rise pointer-events-none fixed left-0 top-0 z-[100] will-change-transform"
    >
      <PieceImage src={piece.image} />
    </div>
  );
}
