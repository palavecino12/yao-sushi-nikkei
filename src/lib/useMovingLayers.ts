import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useEffect, useRef, type RefObject } from "react";

/** Sin cambios de scroll durante este tiempo, el carrusel se considera quieto. */
const IDLE_MS = 600;

/**
 * Marca el contenedor con `data-moving` solo mientras su carrusel se mueve. Los
 * elementos con la clase `moving-layer` (ver `globals.css`) pasan a tener capa propia
 * en ese lapso: la placa de video los gira y escala sin volver a pintar las fotos en
 * cada cuadro (lo que trababa Android). En reposo se quita la marca y se dibujan de
 * nuevo a resolución completa, sin el suavizado de una capa escalada.
 *
 * Escribe directo en el DOM para no renderizar React durante el gesto.
 */
export function useMovingLayers(
  ref: RefObject<HTMLElement | null>,
  scroll: MotionValue<number>,
) {
  const timerRef = useRef(0);

  useMotionValueEvent(scroll, "change", () => {
    const element = ref.current;
    if (!element) return;
    element.dataset.moving = "";
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      delete element.dataset.moving;
    }, IDLE_MS);
  });

  useEffect(() => () => window.clearTimeout(timerRef.current), []);
}
