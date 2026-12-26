"use client";

// Client Component: la escena tiene el texto arriba y la mesa abajo. La mesa
// y los platos son una sola pieza que gira con el scroll horizontal nativo
// (un snap por plato). El carrusel es infinito: las paradas se repiten en
// varias copias y, al asentarse en una copia externa, se recentra en la
// central con un salto equivalente a 360° de giro. El scroll vertical de la
// página no se toca: el gesto táctil vertical sigue siendo del browser y el
// horizontal mueve solo este carrusel.
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ArrowButton } from "@/components/ui/CarouselArrows";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { AddToOrder } from "@/components/order/AddToOrder";
import type { Starter } from "@/data/starters";
import { formatPrice } from "@/lib/formatPrice";
import { DESK_QUERY, useIsDesk } from "@/lib/useIsDesk";
import { useMovingLayers } from "@/lib/useMovingLayers";
import { StarterPlate } from "./StarterPlate";
import { TurntableTable } from "./TurntableTable";
import {
  computeDeskGeometry,
  computeTurntableGeometry,
  deskPanelWidth,
  HEADER_WAVE_TOP,
  HEADER_WAVE_TOP_SM,
  PLATE_ANGLE_STEP,
  type TurntableGeometry,
} from "./turntableGeometry";

/** Copias de las paradas para poder girar sin llegar a los bordes físicos. */
const STOP_COPIES = 5;

/** Copia central sobre la que se mantiene el carrusel tras cada recentrado. */
const CENTER_COPY = Math.floor(STOP_COPIES / 2);

/** Espera para recentrar cuando el scroll queda quieto, en milisegundos. */
const RECENTER_DELAY = 150;

/** Un arrastre con mouse más corto que esto vuelve al plato de partida. */
const DRAG_THRESHOLD = 0.15;

/** Evita el warning de useLayoutEffect durante el render en servidor. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const NAME_CLASS =
  "menu-product-name-dark text-[2rem] leading-[1.05] sm:text-4xl desk:text-[clamp(3rem,4.6vw,4.5rem)] desk:leading-[0.95] desk:text-balance";
const COMPACT_NAME_CLASS =
  "menu-product-name-dark text-[1.75rem] leading-[1.05] sm:text-3xl desk:text-[clamp(3rem,4.6vw,4.5rem)] desk:leading-[0.95] desk:text-balance";
const PRICE_CLASS = "menu-product-price menu-product-price-dark mt-2 text-2xl sm:text-3xl desk:mt-5 desk:text-5xl";

function nameClass(titleSize: "default" | "compact" | undefined) {
  return titleSize === "compact" ? COMPACT_NAME_CLASS : NAME_CLASS;
}

type DragState = {
  pointerId: number;
  startX: number;
  startLeft: number;
  moved: boolean;
};

export function StartersTurntable({ starters }: { starters: Starter[] }) {
  const reduceMotion = useReducedMotion();
  const isDesk = useIsDesk();
  const total = starters.length;
  const stopCount = total * STOP_COPIES;
  const centerStart = total * CENTER_COPY;

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);
  const recenterTimerRef = useRef<number | null>(null);
  const touchingRef = useRef(false); // hay un dedo sobre el carrusel
  const placedStepRef = useRef(0); // paso con el que se posicionó el scroll
  const sceneViewportRef = useRef<{ width: number; height: number } | null>(null);
  const stableHeaderHeightRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [geometry, setGeometry] = useState<TurntableGeometry | null>(null);
  // Título e información comparten fila en escritorio y en pantallas bajas
  // apaisadas (por ejemplo un celular acostado); en retrato se apilan.
  const [headerLayout, setHeaderLayout] = useState({ row: false, wide: false });

  // Ancho de una parada del carrusel (distancia entre platos): se mide en el
  // cliente y se recalcula cuando cambia el tamaño de la sección.
  const stepPx = useMotionValue(1);

  const { scrollX } = useScroll({ container: scrollerRef, axis: "x" });
  useMovingLayers(containerRef, scrollX);

  // Progreso continuo, sin tope: cada 5 pasos la mesa gira 360° y la escena
  // vuelve exactamente a la misma posición, lo que hace invisible el loop.
  const progress = useTransform(() => {
    const step = stepPx.get();
    if (step <= 0) return 0;
    return scrollX.get() / step;
  });

  // Con movimiento reducido la escena salta de plato en plato (sin giros ni
  // escalas intermedias) en lugar de girar de forma continua.
  const visualProgress = useTransform(progress, (value) =>
    reduceMotion ? Math.round(value) : value,
  );

  // La mesa y los platos comparten esta rotación: cada paso gira 72° y deja
  // al plato siguiente arriba, en el foco.
  const rotation = useTransform(
    visualProgress,
    (value) => -value * PLATE_ANGLE_STEP,
  );

  /*
   * Mide el contenedor, el texto real (título + información) y recalcula la
   * geometría completa. Así los tamaños salen del espacio real y no de
   * medidas fijas por resolución.
   */
  const measure = useCallback(() => {
    const container = containerRef.current;
    const header = headerRef.current;
    const title = titleRef.current;
    const info = infoRef.current;
    if (!container || !header || !title || !info) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    // El texto activo puede cambiar de alto al pasar de un producto a otro.
    // La mesa no debe seguir ese cambio: solo se toma una nueva referencia
    // cuando cambia realmente el viewport, por ejemplo al rotar el teléfono.
    const previousViewport = sceneViewportRef.current;
    const viewportChanged =
      !previousViewport ||
      previousViewport.width !== width ||
      previousViewport.height !== height;
    if (viewportChanged) {
      sceneViewportRef.current = { width, height };
      stableHeaderHeightRef.current = header.getBoundingClientRect().height;
    }
    const stableHeaderHeight =
      stableHeaderHeightRef.current ?? header.getBoundingClientRect().height;

    if (window.matchMedia(DESK_QUERY).matches) {
      const next = computeDeskGeometry(width, height);
      setGeometry((previous) =>
        previous && next && previous.width === next.width && previous.height === next.height
          ? previous
          : next,
      );
      return;
    }

    // La ola del header mide 24 px en mobile y 40 px desde `sm` (ver
    // `top-6 sm:top-10` en el bloque de abajo): texto y mesa bajan ese alto
    // para quedar despejados, sin cambiar el tamaño de la mesa.
    const topOffset = window.matchMedia("(min-width: 40rem)").matches
      ? HEADER_WAVE_TOP_SM
      : HEADER_WAVE_TOP;

    // El modo fila se activa en escritorio o en pantallas anchas y bajas.
    const wide = width >= 1024;
    const isRow = wide || (width >= 560 && width > height * 1.4);

    // Tamaño deseado del plato; la geometría después lo limita según la mesa
    // y el alto disponible.
    const preferredPlateSize = isRow
      ? Math.min(width * 0.52, height * 0.86)
      : Math.min(width * 0.78, height * 0.44);

    // Cajas del texto relativas al contenedor para que el plato activo no
    // las pise cuando sube entre el título y la información.
    const containerRect = container.getBoundingClientRect();
    const relativeRect = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left - containerRect.left,
        right: rect.right - containerRect.left,
        top: rect.top - containerRect.top,
        bottom: rect.bottom - containerRect.top,
      };
    };

    const next = computeTurntableGeometry({
      width,
      height,
      topOffset,
      headerHeight: stableHeaderHeight,
      rowLayout: isRow,
      desktop: wide,
      headerBlocks: [relativeRect(title), relativeRect(info)],
      preferredPlateSize,
    });

    setHeaderLayout((previous) =>
      previous.row === isRow && previous.wide === wide
        ? previous
        : { row: isRow, wide },
    );
    setGeometry((previous) => {
      if (!next) return previous;
      if (previous && JSON.stringify(previous) === JSON.stringify(next)) {
        return previous;
      }
      return next;
    });
  }, []);

  useIsomorphicLayoutEffect(() => {
    measure();

    const observer = new ResizeObserver(measure);
    if (containerRef.current) observer.observe(containerRef.current);
    if (headerRef.current) observer.observe(headerRef.current);
    if (titleRef.current) observer.observe(titleRef.current);
    if (infoRef.current) observer.observe(infoRef.current);
    window.addEventListener("resize", measure);

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  /**
   * Vuelve a la copia central sin cambiar el plato activo. El salto de
   * scroll equivale a múltiplos de 5 pasos = 360° de giro, así que la mesa
   * queda exactamente en la misma postura.
   */
  const recenterIfNeeded = useCallback(() => {
    const scroller = scrollerRef.current;
    const step = stepPx.get();
    if (!scroller || step <= 0) return;

    const raw = Math.round(scroller.scrollLeft / step);
    const min = centerStart;
    const max = centerStart + total - 1;
    if (raw >= min && raw <= max) return;

    let normalized = raw;
    while (normalized < min) normalized += total;
    while (normalized > max) normalized -= total;
    scroller.scrollTo({ left: normalized * step, behavior: "instant" });
  }, [centerStart, stepPx, total]);

  const scheduleRecenter = useCallback(() => {
    if (recenterTimerRef.current !== null) {
      window.clearTimeout(recenterTimerRef.current);
    }
    recenterTimerRef.current = window.setTimeout(() => {
      recenterTimerRef.current = null;
      // Recentrar con el dedo (o el mouse) encima le saca la mesa de la mano.
      if (dragRef.current || touchingRef.current) return;
      recenterIfNeeded();
    }, RECENTER_DELAY);
  }, [recenterIfNeeded]);

  useEffect(() => {
    return () => {
      if (recenterTimerRef.current !== null) {
        window.clearTimeout(recenterTimerRef.current);
      }
    };
  }, []);

  // Al cambiar la geometría se mantiene el mismo plato en el foco, en la
  // copia central de las paradas. Se hace antes de pintar para que el snap
  // del browser no alcance a leer un paso viejo con la pista nueva.
  useIsomorphicLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !geometry) return;

    // La geometría también cambia al cambiar el texto del plato activo. Si el paso
    // es el mismo, el scroll ya está bien: moverlo cortaría el gesto en curso.
    if (placedStepRef.current === geometry.step) return;
    placedStepRef.current = geometry.step;

    stepPx.set(geometry.step);
    scroller.scrollTo({
      left: (centerStart + activeIndexRef.current) * geometry.step,
      behavior: "instant",
    });
  }, [centerStart, geometry, stepPx]);

  useMotionValueEvent(scrollX, "change", (x) => {
    const step = stepPx.get();
    if (step <= 0) return;

    const raw = Math.round(x / step);
    const index = ((raw % total) + total) % total;
    activeIndexRef.current = index;
    setActiveIndex((previous) => (previous === index ? previous : index));
    scheduleRecenter();
  });

  function goTo(index: number) {
    const scroller = scrollerRef.current;
    const step = stepPx.get();
    if (!scroller || step <= 0) return;

    const target = Math.min(total - 1, Math.max(0, index));
    const targetRaw = centerStart + target;
    scroller.scrollTo({
      left: targetRaw * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  function moveBy(delta: number) {
    const scroller = scrollerRef.current;
    const step = stepPx.get();
    if (!scroller || step <= 0) return;

    const currentRaw = Math.round(scroller.scrollLeft / step);
    const targetRaw = Math.min(
      stopCount - 1,
      Math.max(0, currentRaw + delta),
    );
    scroller.scrollTo({
      left: targetRaw * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBy(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBy(1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(total - 1);
    }
  }

  // Eventos `touch` y no `pointer`: cuando el navegador toma el gesto para
  // scrollear cancela el puntero aunque el dedo siga apoyado.
  function handleTouch(event: React.TouchEvent<HTMLDivElement>) {
    touchingRef.current = event.touches.length > 0;
    if (!touchingRef.current) scheduleRecenter();
  }

  // Arrastre con mouse en escritorio; el touch usa el scroll nativo del browser.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: scroller.scrollLeft,
      moved: false,
    };
    scroller.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < 4) return;
      drag.moved = true;
      // Al arrastrar apagamos el imán para que la mesa siga al mouse.
      scroller.style.scrollSnapType = "none";
    }
    scroller.scrollLeft = drag.startLeft - dx;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller || event.pointerId !== drag.pointerId) return;

    dragRef.current = null;
    if (scroller.hasPointerCapture(event.pointerId)) {
      scroller.releasePointerCapture(event.pointerId);
    }
    scroller.style.scrollSnapType = "";

    if (cancelled || !drag.moved) return;

    const step = stepPx.get();
    if (step <= 0) return;

    // Si el arrastre fue corto vuelve a la parada original; si pasó el
    // umbral, se acomoda en el plato más cercano.
    const moved = Math.abs(scroller.scrollLeft - drag.startLeft);
    const rawIndex =
      moved < step * DRAG_THRESHOLD
        ? Math.round(drag.startLeft / step)
        : Math.round(scroller.scrollLeft / step);
    const clamped = Math.min(stopCount - 1, Math.max(0, rawIndex));
    const logical = ((clamped % total) + total) % total;
    const targetRaw = centerStart + logical;

    // Si el arrastre terminó en una copia externa, pasamos primero a la
    // parada equivalente de la copia central para que el snap no recorra
    // media pista (el salto es invisible: son múltiplos de 360°).
    const currentRaw = Math.round(scroller.scrollLeft / step);
    if (currentRaw < centerStart || currentRaw > centerStart + total - 1) {
      const currentLogical = ((currentRaw % total) + total) % total;
      const currentCentral = centerStart + currentLogical;
      scroller.scrollLeft += (currentCentral - currentRaw) * step;
    }

    scroller.scrollTo({
      left: targetRaw * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  const active = starters[activeIndex];
  const trackWidth = geometry
    ? geometry.width + (stopCount - 1) * geometry.step
    : "100%";
  const isRowLayout = !isDesk && headerLayout.row;
  const headerPadding = isRowLayout
    ? headerLayout.wide
      ? "12px 40px"
      : "8px 16px"
    : "12px 16px 4px";
  const headerGap = isRowLayout ? (headerLayout.wide ? "1.5rem" : "1rem") : "0.5rem";
  const infoAlignment = isDesk ? "items-start" : isRowLayout ? "items-end" : "items-center";

  return (
    <div ref={containerRef} className="relative size-full">
      {/* Texto: título arriba y plato activo justo encima de la mesa. */}
      <div
        ref={headerRef}
        style={isDesk ? { width: deskPanelWidth(geometry?.width ?? 1280) } : {
          flexDirection: isRowLayout ? "row" : "column",
          alignItems: isRowLayout ? "center" : undefined,
          gap: headerGap,
          padding: headerPadding,
          textAlign: isRowLayout ? "left" : "center",
        }}
        className={`pointer-events-none absolute z-30 flex ${
          isDesk
            ? "inset-y-0 left-0 flex-col items-start justify-center gap-10 pl-[max(2rem,calc((100vw-84rem)/2+2rem))] pr-4 text-left"
            : "inset-x-0 top-6 justify-between sm:top-10"
        }`}
      >
        <div ref={titleRef} className="shrink-0">
          <SectionLabel on="dark">Entradas</SectionLabel>
        </div>

        <div
          ref={infoRef}
          className={`min-w-0 ${isDesk ? "w-full" : isRowLayout ? "max-w-[34rem] text-right" : "mt-3"}`}
        >
          <div
            className={`grid w-full ${
              isDesk ? "justify-items-start" : isRowLayout ? "w-auto justify-items-end" : "justify-items-center"
            }`}
          >
            {/* Copias invisibles: reservan el alto y ancho del nombre más largo. */}
            <div
              aria-hidden="true"
              className={`invisible col-start-1 row-start-1 grid w-full ${
                isDesk ? "justify-items-start" : isRowLayout ? "justify-items-end" : "justify-items-center"
              }`}
            >
              {starters.map((starter) => (
                <div
                  key={starter.name}
                  className={`col-start-1 row-start-1 flex flex-col ${infoAlignment}`}
                >
                  <span className={nameClass(starter.titleSize)}>{starter.name}</span>
                  <span className={PRICE_CLASS}>{formatPrice(starter.price)}</span>
                </div>
              ))}
            </div>

            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`col-start-1 row-start-1 w-full ${
                isDesk ? "text-left" : isRowLayout ? "text-right" : "text-center"
              }`}
            >
                <motion.div
                key={active.name}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`flex flex-col ${infoAlignment}`}
                >
                  <h3 className={nameClass(active.titleSize)}>{active.name}</h3>
                  <p className={PRICE_CLASS}>{formatPrice(active.price)}</p>
                  {/* El bloque de texto ignora los toques: el control tiene que volver a recibirlos. */}
                  <AddToOrder
                    className="pointer-events-auto mt-3 desk:mt-8 desk:!self-start"
                    item={{
                      id: `starter-${active.name}`,
                      name: active.name,
                      price: active.price,
                      image: active.image,
                    }}
                  />
                </motion.div>
            </div>
          </div>
        </div>

        {/* La carta completa de entradas, con precio: se elige sin deslizar. */}
        <ul className="pointer-events-auto hidden w-full max-w-sm border-t-2 border-white/25 pt-3 desk:block desklow:!hidden">
          {starters.map((starter, index) => (
            <li key={starter.name}>
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-current={index === activeIndex}
                className="flex w-full cursor-pointer items-baseline gap-2 py-1.5 text-left text-sm text-white/75 transition-colors hover:text-white aria-[current=true]:font-bold aria-[current=true]:text-white"
              >
                <span aria-hidden="true" className={`size-2 shrink-0 self-center rounded-full ${index === activeIndex ? "bg-blush" : "bg-white/25"}`} />
                <span>{starter.name}</span>
                <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-white/25" />
                <span className="tabular-nums">{formatPrice(starter.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* En escritorio la mesa se funde hacia la columna de texto. */}
      {isDesk && geometry && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 bg-[linear-gradient(90deg,#800000_62%,rgba(128,0,0,0))]"
          style={{ width: deskPanelWidth(geometry.width) + 90 }}
        />
      )}

      {/* La mesa gira sin fin, así que acá las flechas nunca llegan a un límite. */}
      {geometry && isDesk && (
        <>
          <ArrowButton direction="prev" label="Entrada anterior" onClick={() => moveBy(-1)} className="absolute z-30" style={{ left: geometry.focusX - geometry.plateSize / 2 - 76, top: geometry.focusY - 28 }} />
          <ArrowButton direction="next" label="Entrada siguiente" onClick={() => moveBy(1)} className="absolute z-30" style={{ left: geometry.focusX + geometry.plateSize / 2 + 20, top: geometry.focusY - 28 }} />
        </>
      )}

      {/* Lista accesible de todos los platos (la información visible cambia con el foco). */}
      <ul className="sr-only">
        {starters.map((starter) => (
          <li key={starter.name}>
            {starter.name}, {formatPrice(starter.price)}
          </li>
        ))}
      </ul>

      {geometry && (
        /*
         * Mesa y platos como una sola pieza: el contenedor rota alrededor de
         * su centro y los platos van montados en posiciones fijas del anillo.
         * La sección recorta los costados y la máscara ondulada el borde
         * inferior; acá la escena puede bajar hasta la curva roja.
         */
        <motion.div
          aria-hidden="true"
          style={{
            width: geometry.tableSize,
            height: geometry.tableSize,
            left: geometry.tableCenterX - geometry.tableRadius,
            top: geometry.tableCenterY - geometry.tableRadius,
            rotate: rotation,
          }}
          className="pointer-events-none absolute moving-layer z-10"
        >
          <TurntableTable size={geometry.tableSize} />

          {starters.map((starter, index) => (
            <StarterPlate
              key={starter.name}
              starter={starter}
              index={index}
              total={total}
              isActive={index === activeIndex}
              progress={visualProgress}
              rotation={rotation}
              plateSize={geometry.plateSize}
              sideScale={geometry.sideScale}
              orbitRadius={geometry.orbitRadius}
              tableRadius={geometry.tableRadius}
              angleStep={geometry.angleStep}
            />
          ))}
        </motion.div>
      )}

      {/*
        Scroller horizontal nativo: paradas invisibles repetidas en varias
        copias para dar la vuelta sin cortes. Se extiende sobre la franja
        inferior para que el gesto funcione también donde llega la mesa.
      */}
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Entradas. Deslizá horizontalmente para recorrer los platos."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouch}
        onTouchEnd={handleTouch}
        onTouchCancel={handleTouch}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
        style={{ top: geometry?.tableTop ?? 0 }}
        className="absolute inset-x-0 -bottom-6 z-20 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain select-none [scrollbar-width:none] sm:-bottom-10 [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex h-full" style={{ width: trackWidth }}>
          {Array.from({ length: stopCount }, (_, stop) => (
            <div
              key={stop}
              aria-hidden="true"
              className="h-full shrink-0 snap-start snap-always"
              style={{ width: geometry?.step ?? 1 }}
            />
          ))}
          {/* Relleno final para que la última parada pueda alinearse en el foco. */}
          <div
            aria-hidden="true"
            className="h-full shrink-0"
            style={{ width: geometry ? Math.max(0, geometry.width - geometry.step) : 0 }}
          />
        </div>
      </div>
    </div>
  );
}
