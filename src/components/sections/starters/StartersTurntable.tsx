"use client";

// Client Component: la escena tiene el texto arriba y la mesa abajo. La mesa
// y los platos son una sola pieza que gira con el scroll horizontal nativo
// (un snap por plato, sin loop). El scroll vertical de la página no se toca:
// el gesto táctil vertical sigue siendo del browser y el horizontal mueve
// solo este carrusel.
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
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { Starter } from "@/data/starters";
import { formatPrice } from "@/lib/formatPrice";
import { StarterPlate } from "./StarterPlate";
import { TurntableTable } from "./TurntableTable";
import {
  computeTurntableGeometry,
  PLATE_ANGLE_STEP,
  type TurntableGeometry,
} from "./turntableGeometry";

/** Un arrastre con mouse más corto que esto vuelve al plato de partida. */
const DRAG_THRESHOLD = 0.15;

/** Evita el warning de useLayoutEffect durante el render en servidor. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const NAME_CLASS =
  "title-sticker title-sticker-light text-[1.65rem] leading-[1.05] sm:text-3xl lg:text-[2rem]";
const PRICE_CLASS =
  "mt-1.5 rounded-full bg-white px-4 py-0.5 font-display text-xl leading-tight text-bordo sm:text-2xl";

type DragState = {
  pointerId: number;
  startX: number;
  startLeft: number;
  moved: boolean;
};

export function StartersTurntable({ starters }: { starters: Starter[] }) {
  const reduceMotion = useReducedMotion();
  const total = starters.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const dragRef = useRef<DragState | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [geometry, setGeometry] = useState<TurntableGeometry | null>(null);
  // Título e información comparten fila en escritorio y en pantallas bajas
  // apaisadas (por ejemplo un celular acostado); en retrato se apilan.
  const [headerLayout, setHeaderLayout] = useState({ row: false, wide: false });

  // Ancho de una parada del carrusel (distancia entre platos): se mide en el
  // cliente y se recalcula cuando cambia el tamaño de la sección.
  const stepPx = useMotionValue(1);

  const { scrollX } = useScroll({ container: scrollerRef, axis: "x" });

  const progress = useTransform(() => {
    const step = stepPx.get();
    if (step <= 0) return 0;
    return Math.min(total - 1, Math.max(0, scrollX.get() / step));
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
      headerHeight: header.getBoundingClientRect().height,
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

  // Al cambiar la geometría se mantiene el mismo plato en el foco.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !geometry) return;

    stepPx.set(geometry.step);
    scroller.scrollTo({
      left: activeIndexRef.current * geometry.step,
      behavior: "instant",
    });
  }, [geometry, stepPx]);

  useMotionValueEvent(scrollX, "change", (x) => {
    const step = stepPx.get();
    if (step <= 0) return;

    const index = Math.min(total - 1, Math.max(0, Math.round(x / step)));
    activeIndexRef.current = index;
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  function goTo(index: number) {
    const scroller = scrollerRef.current;
    const step = stepPx.get();
    if (!scroller || step <= 0) return;

    const target = Math.min(total - 1, Math.max(0, index));
    scroller.scrollTo({
      left: target * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowLeft: activeIndexRef.current - 1,
      ArrowRight: activeIndexRef.current + 1,
      Home: 0,
      End: total - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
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
    const target = Math.min(total - 1, Math.max(0, rawIndex));
    scroller.scrollTo({
      left: target * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  const active = starters[activeIndex];
  const trackWidth = geometry
    ? geometry.width + (total - 1) * geometry.step
    : "100%";
  const isRowLayout = headerLayout.row;
  const headerPadding = isRowLayout
    ? headerLayout.wide
      ? "12px 40px"
      : "8px 16px"
    : "12px 16px 4px";
  const headerGap = isRowLayout ? (headerLayout.wide ? "1.5rem" : "1rem") : "0.5rem";
  const infoAlignment = isRowLayout ? "items-end" : "items-center";

  return (
    <div ref={containerRef} className="relative size-full overflow-hidden">
      {/* Texto: título arriba y plato activo justo encima de la mesa. */}
      <div
        ref={headerRef}
        style={{
          flexDirection: isRowLayout ? "row" : "column",
          alignItems: isRowLayout ? "center" : undefined,
          gap: headerGap,
          padding: headerPadding,
          textAlign: isRowLayout ? "left" : "center",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-between"
      >
        <div ref={titleRef} className="shrink-0">
          <SectionTitle
            className={`title-sticker-light ${isRowLayout ? "text-left" : "text-center"}`}
          >
            Entradas
          </SectionTitle>
        </div>

        <div
          ref={infoRef}
          className={`min-w-0 ${isRowLayout ? "max-w-[34rem] text-right" : ""}`}
        >
          <div
            className={`grid w-full ${
              isRowLayout ? "w-auto justify-items-end" : "justify-items-center"
            }`}
          >
            {/* Copias invisibles: reservan el alto y ancho del nombre más largo. */}
            <div
              aria-hidden="true"
              className={`invisible col-start-1 row-start-1 grid w-full ${
                isRowLayout ? "justify-items-end" : "justify-items-center"
              }`}
            >
              {starters.map((starter) => (
                <div
                  key={starter.name}
                  className={`col-start-1 row-start-1 flex flex-col ${infoAlignment}`}
                >
                  <span className={NAME_CLASS}>{starter.name}</span>
                  <span className={PRICE_CLASS}>{formatPrice(starter.price)}</span>
                </div>
              ))}
            </div>

            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`col-start-1 row-start-1 w-full ${
                isRowLayout ? "text-right" : "text-center"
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
                <h3 className={NAME_CLASS}>{active.name}</h3>
                <p className={PRICE_CLASS}>{formatPrice(active.price)}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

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
         * El contenedor externo recorta lo que sobra por los costados y abajo.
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
          className="pointer-events-none absolute z-10"
        >
          <TurntableTable size={geometry.tableSize} />

          {starters.map((starter, index) => (
            <StarterPlate
              key={starter.name}
              starter={starter}
              index={index}
              total={total}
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
        Scroller horizontal nativo: una parada invisible por plato, separadas
        por el paso de la geometría. No hay loop ni scroll horizontal de página.
      */}
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Entradas. Deslizá horizontalmente para recorrer los platos."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
        style={{ top: geometry?.tableTop ?? 0 }}
        className="absolute inset-x-0 bottom-0 z-20 touch-auto snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex h-full" style={{ width: trackWidth }}>
          {starters.map((starter) => (
            <div
              key={starter.name}
              aria-hidden="true"
              className="h-full shrink-0 snap-start snap-always"
              style={{ width: geometry?.step ?? 1 }}
            />
          ))}
          {/* Relleno final para que el último plato pueda alinearse en el foco. */}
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
