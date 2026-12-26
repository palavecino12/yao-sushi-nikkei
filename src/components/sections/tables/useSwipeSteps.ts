import { animate } from "motion";
import {
  useCallback,
  useEffect,
  useRef,
  type RefObject,
  type TouchEvent,
} from "react";

/** Recorrido horizontal a partir del cual es un arrastre y no un toque. */
const DRAG_START = 8;
/** Con esto ya se pasa a la siguiente; menos, vuelve a la actual. */
const SWIPE_MIN = 24;
/** Velocidad mínima (px/ms) para que un flick corto también avance. */
const SWIPE_VELOCITY = 0.35;
/** Respaldo por si el navegador no avisa `scrollend` (Safari viejo). */
const SETTLE_FALLBACK = 700;
/** Margen para considerar que el carrusel llegó a la tabla elegida. */
const SETTLE_EPSILON = 0.5;
/** Tiempo sin inercia residual antes de devolverle el imán al carrusel. */
const SETTLE_QUIET = 120;
/** Tope de seguridad para el anclaje contra inercia residual. */
const SETTLE_HOLD_MAX = 1100;

/**
 * En Android la inercia del dedo sigue viva después de soltar y empuja contra el viaje
 * suave: el anclaje la corregía cuadro por cuadro y la tabla "temblaba" al centrarse
 * (salvo en las puntas, donde el borde la frena). Sacar el scroll horizontal mientras
 * dura el viaje corta esa inercia; `scrollTo` sigue funcionando. En iPhone no hace falta.
 */
function stopMomentum(scroller: HTMLElement) {
  if (isAndroid()) scroller.style.overflowX = "hidden";
}

type VerticalScroll = {
  element: Element;
  top: number;
};

type Gesture = {
  touchId: number;
  x: number;
  y: number;
  time: number;
  scrollLeft: number;
  from: number; // tabla desde la que arrancó el gesto
  verticals: VerticalScroll[];
  /** Eje que tomó el navegador para scrollear; `null` mientras no se define. */
  axis: "x" | "y" | null;
};

type Settle = {
  index: number;
  to: number;
  scroller: HTMLDivElement;
  timer: number;
  raf: number;
  /** "travel": viaja el scroll suave; "hold": ancla el destino hasta que se agota la inercia. */
  phase: "travel" | "hold";
  holdStart: number;
  lastDrift: number;
  onScrollEnd: () => void;
  /** Viaje animado a mano (solo Android). */
  travel?: { stop: () => void };
};

/**
 * Viaje de una tabla a otra en Android. El scroll suave nativo de Chrome dura mucho menos
 * que el de iPhone y casi no se veía el movimiento, así que ahí lo animamos nosotros.
 * Para hacerlo más lento o más rápido, cambiar `duration` (segundos).
 */
const ANDROID_TRAVEL = { duration: 0.55, ease: [0.25, 0.6, 0.3, 1] as const };

export function isAndroid() {
  return /Android/i.test(navigator.userAgent);
}

/** Scrolls verticales de los ancestros, para distinguir un swipe vertical de uno horizontal. */
function measureVerticalScrolls(start: HTMLElement): VerticalScroll[] {
  const scrolls: VerticalScroll[] = [];
  let node = start.parentElement;

  while (node) {
    const { overflowY } = getComputedStyle(node);
    const scrollable =
      (overflowY === "auto" || overflowY === "scroll") &&
      node.scrollHeight > node.clientHeight;
    if (scrollable) scrolls.push({ element: node, top: node.scrollTop });
    node = node.parentElement;
  }

  const root = document.scrollingElement;
  if (
    root &&
    root.scrollHeight > root.clientHeight &&
    !scrolls.some((scroll) => scroll.element === root)
  ) {
    scrolls.push({ element: root, top: root.scrollTop });
  }

  return scrolls;
}

type TouchPoint = {
  identifier: number;
  clientX: number;
  clientY: number;
};

function findTouch(
  list: { length: number; [index: number]: TouchPoint },
  id: number,
): TouchPoint | null {
  for (let i = 0; i < list.length; i++) {
    if (list[i].identifier === id) return list[i];
  }
  return null;
}

/** Eje que scrolleó el navegador durante el gesto, según cuánto se movió cada scroller. */
function scrolledAxis(
  gesture: Gesture,
  scroller: HTMLElement,
): "x" | "y" | null {
  const horizontal = Math.abs(scroller.scrollLeft - gesture.scrollLeft);
  const vertical = gesture.verticals.reduce(
    (max, item) => Math.max(max, Math.abs(item.element.scrollTop - item.top)),
    0,
  );
  if (horizontal <= 0.5 && vertical <= 0.5) return null;
  return horizontal >= vertical ? "x" : "y";
}

/**
 * Deslizamiento táctil "de a uno", como los reels, dejando que el dedo mueva
 * el carrusel con el scroll horizontal nativo (igual que Rolls). El hook solo
 * decide a qué tabla acomodarse al soltar y deja que el viaje lo haga el
 * navegador con un único `scrollTo` suave: nada de escribir `scrollLeft` cuadro
 * por cuadro, que pelearía con la inercia y dejaría tablas a medio centrar.
 */
export function useSwipeSteps(
  scrollerRef: RefObject<HTMLDivElement | null>,
  positionsRef: RefObject<number[]>,
  reduceMotion: boolean | null,
  onSettle?: (index: number) => void,
) {
  const gestureRef = useRef<Gesture | null>(null);
  const settleRef = useRef<Settle | null>(null);
  const onSettleRef = useRef(onSettle);

  useEffect(() => {
    onSettleRef.current = onSettle;
  }, [onSettle]);

  const detachSettle = useCallback((settle: Settle) => {
    settle.travel?.stop();
    window.clearTimeout(settle.timer);
    if (settle.raf) cancelAnimationFrame(settle.raf);
    settle.scroller.removeEventListener("scrollend", settle.onScrollEnd);
  }, []);

  const clearSettle = useCallback(() => {
    const settle = settleRef.current;
    if (!settle) return null;
    settleRef.current = null;
    detachSettle(settle);
    settle.scroller.style.overflowX = "";
    return settle;
  }, [detachSettle]);

  const completeSettle = useCallback(
    (settle: Settle) => {
      if (settleRef.current !== settle) return;
      clearSettle();
      if (Math.abs(settle.scroller.scrollLeft - settle.to) > SETTLE_EPSILON) {
        settle.scroller.scrollLeft = settle.to;
      }
      settle.scroller.style.scrollSnapType = "";
      onSettleRef.current?.(settle.index);
    },
    [clearSettle],
  );

  /*
   * El scroll suave programático llega al destino, pero el impulso del gesto
   * nativo puede seguir vivo y volver a mover el carrusel un instante después
   * (y con el imán prendido saltaría a otra tabla). Por eso, al terminar el
   * viaje se mantiene el destino anclado unos cuadros más, corrigiendo
   * cualquier deriva, hasta que la inercia se apaga de verdad.
   */
  const holdSettle = useCallback(
    (settle: Settle) => {
      if (settleRef.current !== settle || settle.phase === "hold") return;
      settle.phase = "hold";
      window.clearTimeout(settle.timer);
      settle.scroller.removeEventListener("scrollend", settle.onScrollEnd);

      const now = performance.now();
      settle.holdStart = now;
      settle.lastDrift = now;
      if (Math.abs(settle.scroller.scrollLeft - settle.to) > SETTLE_EPSILON) {
        settle.scroller.scrollLeft = settle.to;
      }

      const tick = () => {
        if (settleRef.current !== settle || settle.phase !== "hold") return;
        const scroller = settle.scroller;
        const time = performance.now();

        if (Math.abs(scroller.scrollLeft - settle.to) > SETTLE_EPSILON) {
          scroller.scrollLeft = settle.to;
          settle.lastDrift = time;
        }

        const quiet = time - settle.lastDrift >= SETTLE_QUIET;
        const expired = time - settle.holdStart >= SETTLE_HOLD_MAX;
        if (quiet || expired) {
          // Se corrige una última vez antes de devolver el imán de CSS.
          if (Math.abs(scroller.scrollLeft - settle.to) > SETTLE_EPSILON) {
            scroller.scrollLeft = settle.to;
          }
          settle.raf = 0;
          completeSettle(settle);
          return;
        }

        settle.raf = requestAnimationFrame(tick);
      };

      settle.raf = requestAnimationFrame(tick);
    },
    [completeSettle],
  );

  /** Corta lo que esté en curso y devuelve el imán de CSS. */
  const cancel = useCallback(() => {
    gestureRef.current = null;
    clearSettle();
    if (scrollerRef.current) scrollerRef.current.style.scrollSnapType = "";
  }, [clearSettle, scrollerRef]);

  useEffect(() => cancel, [cancel]);

  const nearest = useCallback(
    (x: number) =>
      positionsRef.current.reduce(
        (best, position, i, all) =>
          Math.abs(x - position) < Math.abs(x - all[best]) ? i : best,
        0,
      ),
    [positionsRef],
  );

  /** Lleva el carrusel hasta la tabla `index`. */
  const settle = useCallback((index: number) => {
    const scroller = scrollerRef.current;
    const positions = positionsRef.current;
    if (!scroller || positions.length === 0) return;

    clearSettle();

    const last = positions.length - 1;
    const target = Math.min(last, Math.max(0, index));
    const to = positions[target] ?? 0;
    const from = scroller.scrollLeft;

    scroller.style.scrollSnapType = "none";

    if (reduceMotion || Math.abs(to - from) <= SETTLE_EPSILON) {
      if (Math.abs(to - from) > SETTLE_EPSILON) {
        scroller.scrollTo({ left: to, behavior: "instant" });
      }
      scroller.style.scrollSnapType = "";
      onSettleRef.current?.(target);
      return;
    }

    // Un solo viaje manejado por el navegador: primero se frena la inercia
    // del arrastre y después se pide el scroll suave hasta la tabla elegida.
    stopMomentum(scroller);
    scroller.scrollTo({ left: from, behavior: "instant" });

    const settle: Settle = {
      index: target,
      to,
      scroller,
      timer: 0,
      raf: 0,
      phase: "travel",
      holdStart: 0,
      lastDrift: 0,
      onScrollEnd: () => holdSettle(settle),
    };
    settleRef.current = settle;

    if (isAndroid()) {
      settle.travel = animate(from, to, {
        ...ANDROID_TRAVEL,
        onUpdate: (left) => {
          scroller.scrollLeft = left;
        },
        onComplete: () => holdSettle(settle),
      });
      return;
    }

    scroller.scrollTo({ left: to, behavior: "smooth" });
    settle.timer = window.setTimeout(
      () => holdSettle(settle),
      SETTLE_FALLBACK,
    );
    // El oyente se engancha recién en el próximo cuadro para no confundir un
    // `scrollend` del frenado instantáneo con el final del viaje suave.
    settle.raf = requestAnimationFrame(() => {
      settle.raf = 0;
      if (settleRef.current !== settle || settle.phase !== "travel") return;
      scroller.addEventListener("scrollend", settle.onScrollEnd, {
        passive: true,
      });
    });
  }, [clearSettle, holdSettle, positionsRef, reduceMotion, scrollerRef]);

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    const scroller = event.currentTarget;
    if (event.touches.length !== 1) {
      gestureRef.current = null;
      if (!settleRef.current) scroller.style.scrollSnapType = "";
      return;
    }

    // Si el carrusel venía viajando, se completa el salto en el acto para que
    // el gesto nuevo arranque desde una tabla y no desde media posición.
    const running = clearSettle();
    if (running) {
      if (Math.abs(scroller.scrollLeft - running.to) > SETTLE_EPSILON) {
        scroller.scrollTo({ left: running.to, behavior: "instant" });
      }
      onSettleRef.current?.(running.index);
    }

    scroller.style.scrollSnapType = "none";

    const touch = event.touches[0];
    gestureRef.current = {
      touchId: touch.identifier,
      x: touch.clientX,
      y: touch.clientY,
      time: performance.now(),
      scrollLeft: scroller.scrollLeft,
      // Dos gestos seguidos avanzan dos tablas, aunque el primero no haya terminado.
      from: nearest(scroller.scrollLeft),
      verticals: measureVerticalScrolls(scroller),
      axis: null,
    };
  }

  // Mientras el dedo arrastra solo se mira qué eje scrolleó el navegador.
  function onTouchMove(event: TouchEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (event.touches.length > 1) {
      gestureRef.current = null;
      if (!settleRef.current) event.currentTarget.style.scrollSnapType = "";
      return;
    }
    if (gesture.axis) return;

    const axis = scrolledAxis(gesture, event.currentTarget);
    if (axis) gesture.axis = axis;
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture) return;

    const touch = findTouch(event.changedTouches, gesture.touchId);
    if (!touch) return;
    gestureRef.current = null;

    const scroller = event.currentTarget;
    const dx = touch.clientX - gesture.x;
    const dy = touch.clientY - gesture.y;

    // Si el gesto lo tomó el scroll vertical, se deja que la página siga sola.
    const axis =
      gesture.axis ??
      scrolledAxis(gesture, scroller) ??
      (Math.abs(dx) > Math.abs(dy) ? "x" : "y");
    if (axis !== "x") {
      scroller.style.scrollSnapType = "";
      return;
    }

    const elapsed = Math.max(1, performance.now() - gesture.time);
    const velocity = Math.abs(dx) / elapsed;
    const wantsStep =
      Math.abs(dx) >= SWIPE_MIN ||
      (Math.abs(dx) >= DRAG_START && velocity >= SWIPE_VELOCITY);
    // Si no alcanza, vuelve a la tabla de la que salió.
    const target = wantsStep ? gesture.from - Math.sign(dx) : gesture.from;
    settle(target);
  }

  function onTouchCancel() {
    gestureRef.current = null;
    const scroller = scrollerRef.current;
    if (scroller && !settleRef.current) scroller.style.scrollSnapType = "";
  }

  return {
    cancel,
    settle,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
  };
}
