import { animate } from "motion/react";
import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from "react";

/** Recorrido horizontal a partir del cual es un arrastre y no un toque. */
const DRAG_START = 10;
/** Con esto ya se pasa a la siguiente; menos, vuelve a la actual. */
const SWIPE_MIN = 24;

type Gesture = {
  pointerId: number;
  x: number;
  y: number;
  scrollLeft: number;
  from: number; // tabla desde la que arrancó el gesto
  isDragging: boolean;
  interrupted: boolean; // se apoyó el dedo mientras el carrusel todavía viajaba
};

/**
 * Deslizamiento táctil "de a uno", como los reels: mientras el dedo se mueve el
 * carrusel lo sigue, y al soltar completa siempre el viaje hasta una tabla. No
 * depende del imán de scroll del navegador, que en algunos teléfonos dejaba las
 * tablas a mitad de camino. El gesto vertical sigue siendo nativo
 * (`touch-action: pan-y` en el scroller). Con mouse o trackpad no interviene.
 */
export function useSwipeSteps(
  scrollerRef: RefObject<HTMLDivElement | null>,
  positionsRef: RefObject<number[]>,
  reduceMotion: boolean | null,
) {
  const gestureRef = useRef<Gesture | null>(null);
  const animationRef = useRef<{ stop: () => void; target: number } | null>(null);

  /** Corta lo que esté en curso y devuelve el imán de CSS. */
  const cancel = useCallback(() => {
    gestureRef.current = null;
    animationRef.current?.stop();
    animationRef.current = null;
    if (scrollerRef.current) scrollerRef.current.style.scrollSnapType = "";
  }, [scrollerRef]);

  useEffect(() => cancel, [cancel]);

  function nearest(x: number) {
    return positionsRef.current.reduce(
      (best, position, i, all) => (Math.abs(x - position) < Math.abs(x - all[best]) ? i : best),
      0,
    );
  }

  function settle(index: number) {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const last = positionsRef.current.length - 1;
    const target = Math.min(last, Math.max(0, index));

    // Con el imán prendido, el navegador saltaría en cada paso de la animación.
    scroller.style.scrollSnapType = "none";
    const controls = animate(scroller.scrollLeft, positionsRef.current[target] ?? 0, {
      duration: reduceMotion ? 0 : 0.35,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (value) => {
        scroller.scrollLeft = value;
      },
      onComplete: () => {
        animationRef.current = null;
        scroller.style.scrollSnapType = "";
      },
    });
    animationRef.current = { stop: () => controls.stop(), target };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    const scroller = event.currentTarget;
    const running = animationRef.current;
    running?.stop();
    animationRef.current = null;

    gestureRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrollLeft: scroller.scrollLeft,
      // Dos gestos seguidos avanzan dos tablas, aunque el primero no haya terminado.
      from: running?.target ?? nearest(scroller.scrollLeft),
      isDragging: false,
      interrupted: running !== null,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dx = event.clientX - gesture.x;

    if (!gesture.isDragging) {
      if (Math.abs(dx) <= DRAG_START || Math.abs(dx) <= Math.abs(event.clientY - gesture.y)) return;
      gesture.isDragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.scrollSnapType = "none";
    }
    event.currentTarget.scrollLeft = gesture.scrollLeft - dx;
  }

  function finish(event: PointerEvent<HTMLDivElement>, isCancel: boolean) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    gestureRef.current = null;
    // Un toque común no mueve nada: lo resuelve la tarjeta.
    if (!gesture.isDragging && !gesture.interrupted) return;

    const dx = event.clientX - gesture.x;
    const step =
      !isCancel && gesture.isDragging && Math.abs(dx) >= SWIPE_MIN ? -Math.sign(dx) : 0;
    settle(gesture.from + step);
  }

  return {
    cancel,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: PointerEvent<HTMLDivElement>) => finish(event, false),
      onPointerCancel: (event: PointerEvent<HTMLDivElement>) => finish(event, true),
    },
  };
}
