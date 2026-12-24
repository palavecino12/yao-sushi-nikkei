"use client";

// Client Component: mide el scroll horizontal y anima cada tabla según su
// distancia al centro. En táctil el gesto lo maneja `useSwipeSteps` (de a una
// tabla); con trackpad, el "imán" es CSS (scroll-snap). Motion maneja escala,
// opacidad y giro.
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AddToOrder } from "@/components/order/AddToOrder";
import { CarouselArrows } from "@/components/ui/CarouselArrows";
import { PlateIcon } from "@/components/ui/Icons";
import type { SushiTable } from "@/data/tables";
import { formatPrice } from "@/lib/formatPrice";
import { TableCard } from "./TableCard";
import { useSwipeSteps } from "./useSwipeSteps";

type TablesCarouselProps = {
  tables: SushiTable[];
  variant?: "daily" | "custom";
  initialPieces?: number;
  onSelectTable?: (pieces: number) => void;
  leavingPieces?: number | null;
  /** "cancel": vuelve girando y bajando; "added": entra vacío tras viajar al carrito. */
  returnMode?: "cancel" | "added" | null;
  /** `eager` cuando el apartado está por verse. */
  imageLoading?: "eager" | "lazy";
};

export function TablesCarousel({
  tables,
  variant = "daily",
  initialPieces,
  onSelectTable,
  leavingPieces = null,
  returnMode = null,
  imageLoading = "lazy",
}: TablesCarouselProps) {
  const isCustom = variant === "custom";
  const carouselLabel = isCustom ? "Tablas para armar" : "Tablas combinadas del día";

  const isLeaving = leavingPieces !== null;
  const isReturning = returnMode !== null;
  const isCancelReturn = returnMode === "cancel";
  const isAddedReturn = returnMode === "added";
  const reduceMotion = useReducedMotion();
  const initialIndex = Math.max(
    0,
    tables.findIndex((table) => table.pieces === initialPieces),
  );
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const positionsRef = useRef<number[]>([]);
  const activeIndexRef = useRef(initialIndex);
  const layoutVersion = useMotionValue(0);
  const { scrollX } = useScroll({ container: scrollerRef });
  // El scroll nativo del carrusel debe ser también la posición visual. Un
  // spring acá dejaba las tablas atrasadas respecto del dedo y del snap.
  const cardScrollX = scrollX;

  // Cada tabla puede tener distinto ancho (sobre todo en mobile), así que las
  // posiciones de snap se miden y la animación usa un índice fraccional continuo.
  const progress = useTransform(() => {
    layoutVersion.get();
    const positions = positionsRef.current;
    if (positions.length === 0) return activeIndexRef.current;

    const x = cardScrollX.get();
    if (x <= positions[0]) return 0;

    for (let i = 0; i < positions.length - 1; i++) {
      if (x <= positions[i + 1]) {
        const span = positions[i + 1] - positions[i];
        return span === 0 ? i : i + (x - positions[i]) / span;
      }
    }
    return positions.length - 1;
  });

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isReady, setIsReady] = useState(isReturning);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  function nearestIndex(x: number) {
    const positions = positionsRef.current;
    if (positions.length === 0) return 0;

    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < positions.length; i++) {
      const distance = Math.abs(x - positions[i]);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    return best;
  }

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const list = listRef.current;
    if (!scroller || !list) return;

    function measure() {
      const cards = Array.from(list!.children) as HTMLElement[];
      if (cards.length === 0) return;

      const viewport = scroller!.clientWidth;
      const first = cards[0];
      const last = cards[cards.length - 1];

      // Centra la primera y la última aunque tengan anchos diferentes.
      list!.style.paddingLeft = `${Math.max(0, viewport / 2 - first.offsetWidth / 2)}px`;
      list!.style.paddingRight = `${Math.max(0, viewport / 2 - last.offsetWidth / 2)}px`;

      positionsRef.current = cards.map(
        (card) => card.offsetLeft + card.offsetWidth / 2 - viewport / 2,
      );
      layoutVersion.set(layoutVersion.get() + 1);
    }

    measure();

    // Al volver del armado el carrusel se monta con la tabla elegida ya centrada.
    // Saltamos los valores de scroll para que la tabla activa no arranque inclinada
    // mientras la posición visual se actualiza.
    function centerOn(index: number) {
      const target = positionsRef.current[index] ?? 0;
      scroller!.scrollTo({ left: target, behavior: "instant" });
      scrollX.jump(target);
    }

    centerOn(activeIndexRef.current);
    setIsReady(true);

    // Si cambia el tamaño (por ejemplo, al girar el teléfono) se mantiene centrada la misma tabla.
    // Solo importa el ancho: un cambio de alto no mueve las posiciones y
    // recentrar en ese momento cortaría el gesto.
    let width = scroller.clientWidth;
    const observer = new ResizeObserver(() => {
      if (scroller.clientWidth === width) return;
      width = scroller.clientWidth;
      const current = activeIndexRef.current;
      measure();
      centerOn(current);
    });
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [layoutVersion, scrollX]);

  useMotionValueEvent(scrollX, "change", (x) => {
    const index = nearestIndex(x);
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  const swipe = useSwipeSteps(scrollerRef, positionsRef, reduceMotion);
  const cancelSwipe = swipe.cancel;

  // Referencia estable para que `memo` evite renderizar las tablas que no cambian.
  const goTo = useCallback(
    (index: number) => {
      const target = Math.min(tables.length - 1, Math.max(0, index));
      cancelSwipe();
      scrollerRef.current?.scrollTo({
        left: positionsRef.current[target] ?? 0,
        behavior: reduceMotion ? "instant" : "smooth",
      });
    },
    [cancelSwipe, reduceMotion, tables.length],
  );

  function handleKeyDown(event: React.KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: tables.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
  }

  return (
    <div className="relative z-10 mt-1 w-full [--card-w:min(62vw,16rem)] short:mt-0 sm:mt-2 desk:contents desk:[--card-w:calc(min(66svh,40rem)*0.63-3.25rem)]">
      <div className="relative w-full desk:col-start-2 desk:row-span-2 desk:row-start-1 desk:min-w-0 desk:self-center">
      <div
        ref={scrollerRef}
        data-carousel-scroller
        role="region"
        aria-roledescription="carrusel"
         aria-label={carouselLabel}
         tabIndex={0}
         onKeyDown={handleKeyDown}
         {...swipe.handlers}
         className={`desk-fade-x touch-pan-y touch-pinch-zoom select-none snap-x snap-mandatory overflow-x-auto [-webkit-touch-callout:none] overflow-y-hidden overscroll-x-contain pb-8 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden short:pb-5 snug:pb-5 ${
          isReady ? "opacity-100" : "opacity-0"
        } ${
          // Al volver del armado la tabla baja desde arriba: extendemos el área
          // de recorte del scroller para que no la corte en su borde superior.
          isCustom && isCancelReturn
            ? "-mt-[100svh] pt-[calc(100svh+1rem)]"
            : "pt-3 short:pt-2 sm:pt-4"
        }`}
      >
        {/* En mobile cada tabla ocupa su ancho real y el gap es menor; el padding lateral se mide en JS. */}
        {/* Las cajas de snap son estables, pero las tablas se superponen para
            que las vecinas queden visibles detrás de la protagonista. */}
        <ul ref={listRef} className="flex w-max gap-0 sm:gap-1.5">
          {tables.map((table, index) => {
            const side = index < activeIndex ? -1 : 1;
            const shouldLeave = isLeaving && index !== activeIndex;
            const shouldEnter = isReturning && index !== activeIndex;
            const isAddedActive = isAddedReturn && index === activeIndex;

            return (
            <motion.li
              key={table.pieces}
              aria-label={`${table.pieces} piezas`}
              initial={
                shouldEnter
                  ? { x: `${side * 38}%`, opacity: 0, scale: 0.97 }
                  : isAddedActive
                    ? reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 14, scale: 0.94 }
                    : false
              }
              animate={
                shouldLeave
                  ? { x: `${side * 48}%`, opacity: 0, scale: 0.96 }
                  : { x: 0, y: 0, opacity: 1, scale: 1 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion
                  ? 0
                  : shouldEnter
                    ? 0.18
                    : isAddedActive
                      ? 0.05
                      : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="-ml-16 flex w-[var(--card-w)] shrink-0 snap-center items-center justify-center first:ml-0 sm:-ml-20 sm:first:ml-0 desk:-ml-[calc(var(--card-w)*0.2)] desk:first:ml-0"
            >
              <TableCard
                table={table}
                index={index}
                progress={progress}
                variant={variant}
                isActive={index === activeIndex}
                onSelect={goTo}
                onActivate={isCustom ? onSelectTable : undefined}
                layoutId={
                  isCustom && index === activeIndex && onSelectTable && !isAddedReturn
                    ? `custom-table-${table.pieces}`
                    : undefined
                }
                returnFromHorizontal={isCancelReturn && index === activeIndex}
                loading={imageLoading}
              />
            </motion.li>
            );
          })}
        </ul>
      </div>
      <CarouselArrows index={activeIndex} total={tables.length} noun="Tabla" onChange={goTo} />
      </div>

      <TableInfo
        table={tables[activeIndex]}
        variant={variant}
        onSelectTable={onSelectTable}
        tables={tables}
        onPick={goTo}
      />
    </div>
  );
}

/** Piezas y precio de la tabla activa. Se anima aparte del carrusel. */
function TableInfo({
  table,
  variant,
  onSelectTable,
  tables,
  onPick,
}: {
  tables: SushiTable[];
  onPick: (index: number) => void;
  table: SushiTable;
  variant: "daily" | "custom";
  onSelectTable?: (pieces: number) => void;
}) {
  const reduceMotion = useReducedMotion();
  const isCustom = variant === "custom";
  const price = isCustom ? table.customPrice : table.dailyPrice;

  return (
    <div className="mx-auto mt-3 flex min-h-36 max-w-xl flex-col items-center short:mt-2 short:min-h-32 snug:mt-1 desk:col-start-1 desk:row-start-2 desk:mx-0 desk:mt-8 desk:items-start desk:self-start desklow:mt-4">
      {/* Selector directo de tamaño: en escritorio no hace falta deslizar. */}
      <div role="group" aria-label="Cantidad de piezas" className="mb-6 hidden gap-2 desk:flex desklow:mb-3">
        {tables.map((option, index) => (
          <button
            key={option.pieces}
            type="button"
            aria-pressed={option.pieces === table.pieces}
            onClick={() => onPick(index)}
            className="grid size-14 cursor-pointer desklow:size-11 place-items-center rounded-2xl border-2 border-white/40 font-display text-xl text-white transition-colors hover:border-white aria-pressed:border-ink aria-pressed:bg-paper aria-pressed:text-bordo aria-pressed:shadow-[3px_3px_0_0_var(--color-ink)]"
          >
            {option.pieces}
          </button>
        ))}
      </div>
      <motion.div
        key={`${variant}-${table.pieces}`}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col items-center text-center desk:items-start desk:text-left"
      >
        <p className="flex items-baseline gap-2 leading-none">
          <span className="font-display text-5xl short:text-4xl sm:text-6xl desk:text-8xl desklow:!text-6xl">
            {table.pieces}
          </span>
          <span className="font-display text-2xl short:text-xl desk:text-4xl">piezas</span>
        </p>
        <p className="menu-product-price menu-product-price-dark mt-3 text-3xl short:mt-1.5 short:text-2xl sm:text-4xl desk:mt-4 desk:text-5xl desklow:mt-2 desklow:!text-3xl">
          {formatPrice(price)}
        </p>
        {isCustom ? (
          <button
            type="button"
            onClick={() => onSelectTable?.(table.pieces)}
            className="add-button mt-4 desk:mt-6 desklow:mt-3"
          >
            <PlateIcon className="size-6" />
            Armar esta tabla
          </button>
        ) : (
          <AddToOrder
            className="mt-4 desk:mt-6 desk:!self-start desklow:mt-3"
            item={{
              id: `table-daily-${table.pieces}`,
              name: `Tabla combinada · ${table.pieces} piezas`,
              price: table.dailyPrice,
              image: table.image,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
