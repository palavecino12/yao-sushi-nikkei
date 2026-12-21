"use client";

// Client Component: mide el scroll horizontal y anima cada tabla según su
// distancia al centro. El deslizamiento y el "imán" al centro son CSS nativo
// (scroll-snap); Motion suaviza el seguimiento y maneja escala, opacidad y giro.
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SushiTable } from "@/data/tables";
import { formatPrice } from "@/lib/formatPrice";
import { EmptyTableCard } from "./EmptyTableCard";
import { TableCard } from "./TableCard";

type TablesCarouselProps = {
  tables: SushiTable[];
  variant?: "daily" | "custom";
  initialPieces?: number;
  onSelectTable?: (pieces: number) => void;
  onAddTable?: (table: SushiTable) => void;
  filledByPieces?: Record<number, Record<number, string>>;
  leavingPieces?: number | null;
  returning?: boolean;
};

export function TablesCarousel({
  tables,
  variant = "daily",
  initialPieces,
  onSelectTable,
  onAddTable,
  filledByPieces,
  leavingPieces = null,
  returning = false,
}: TablesCarouselProps) {
  const isCustom = variant === "custom";
  const carouselLabel = isCustom ? "Tablas para armar" : "Tablas combinadas del día";

  const isLeaving = leavingPieces !== null;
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
  // Las tablas acompañan el scroll con un leve retardo y se asientan suaves.
  const smoothScrollX = useSpring(scrollX, {
    stiffness: 120,
    damping: 20,
    mass: 0.6,
  });
  const cardScrollX = reduceMotion ? scrollX : smoothScrollX;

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
  const [isReady, setIsReady] = useState(returning);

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
    // mientras el spring viaja desde 0 hasta su posición real.
    function centerOn(index: number) {
      const target = positionsRef.current[index] ?? 0;
      scroller!.scrollTo({ left: target, behavior: "instant" });
      scrollX.jump(target);
      smoothScrollX.jump(target);
    }

    centerOn(activeIndexRef.current);
    setIsReady(true);

    // Si cambia el tamaño (por ejemplo, al girar el teléfono) se mantiene centrada la misma tabla.
    const observer = new ResizeObserver(() => {
      const current = activeIndexRef.current;
      measure();
      centerOn(current);
    });
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [layoutVersion, scrollX, smoothScrollX]);

  useMotionValueEvent(scrollX, "change", (x) => {
    const index = nearestIndex(x);
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  function goTo(index: number) {
    const target = Math.min(tables.length - 1, Math.max(0, index));
    scrollerRef.current?.scrollTo({
      left: positionsRef.current[target] ?? 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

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
    <div className="relative z-10 mt-1 w-full [--card-w:min(62vw,16rem)] short:mt-0 sm:mt-2">
      <div
        ref={scrollerRef}
        data-carousel-scroller
        role="region"
        aria-roledescription="carrusel"
        aria-label={carouselLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-8 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden short:pb-5 ${
          isReady ? "opacity-100" : "opacity-0"
        } ${
          // Al volver del armado la tabla baja desde arriba: extendemos el área
          // de recorte del scroller para que no la corte en su borde superior.
          isCustom && returning
            ? "-mt-[100svh] pt-[calc(100svh+1rem)]"
            : "pt-3 short:pt-2 sm:pt-4"
        }`}
      >
        {/* En mobile cada tabla ocupa su ancho real y el gap es menor; el padding lateral se mide en JS. */}
        <ul ref={listRef} className="flex w-max gap-6 sm:gap-1.5">
          {tables.map((table, index) => {
            const side = index < activeIndex ? -1 : 1;
            const shouldLeave = isLeaving && index !== activeIndex;
            const shouldEnter = returning && index !== activeIndex;

            return (
            <motion.li
              key={table.pieces}
              aria-label={`${table.pieces} piezas`}
              initial={
                shouldEnter
                  ? { x: `${side * 38}%`, opacity: 0, scale: 0.97 }
                  : false
              }
              animate={
                shouldLeave
                  ? { x: `${side * 48}%`, opacity: 0, scale: 0.96 }
                  : { x: 0, opacity: 1, scale: 1 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : shouldEnter ? 0.18 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`shrink-0 snap-center sm:w-[var(--card-w)] ${index === 0 ? "mr-6 sm:mr-0" : ""}`}
            >
              {isCustom ? (
                <EmptyTableCard
                  table={table}
                  index={index}
                  progress={progress}
                  isActive={index === activeIndex}
                  onSelect={() => goTo(index)}
                  onActivate={
                    onSelectTable ? () => onSelectTable(table.pieces) : undefined
                  }
                  filled={filledByPieces?.[table.pieces]}
                  layoutId={
                    index === activeIndex && onSelectTable
                      ? `custom-table-${table.pieces}`
                      : undefined
                  }
                  returnFromHorizontal={returning && index === activeIndex}
                  contentKey={variant}
                />
              ) : (
                <TableCard
                  table={table}
                  index={index}
                  progress={progress}
                  isActive={index === activeIndex}
                  onSelect={() => goTo(index)}
                  contentKey={variant}
                />
              )}
            </motion.li>
            );
          })}
        </ul>
      </div>

      <TableInfo
        table={tables[activeIndex]}
        variant={variant}
        onAdd={onAddTable}
      />
    </div>
  );
}

/** Piezas y precio de la tabla activa. Se anima aparte del carrusel. */
function TableInfo({
  table,
  variant,
  onAdd,
}: {
  table: SushiTable;
  variant: "daily" | "custom";
  onAdd?: (table: SushiTable) => void;
}) {
  const reduceMotion = useReducedMotion();
  const isCustom = variant === "custom";
  const price = isCustom ? table.customPrice : table.dailyPrice;

  return (
    <div className="mx-auto mt-3 flex min-h-28 max-w-xl justify-center short:mt-2 short:min-h-24">
      <motion.div
        key={`${variant}-${table.pieces}`}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col items-center text-center"
      >
        <p className="flex items-baseline gap-2 leading-none">
          <span className="menu-product-name-dark text-5xl short:text-4xl sm:text-6xl">
            {table.pieces}
          </span>
          <span className="font-display text-2xl short:text-xl">piezas</span>
        </p>
        <p className="menu-product-price mt-2 text-2xl short:mt-1.5 short:text-xl sm:text-3xl">
          {formatPrice(price)}
        </p>
        {variant === "daily" && onAdd ? (
          <button
            type="button"
            onClick={() => onAdd(table)}
            aria-label={`Agregar tabla de ${table.pieces} piezas al pedido`}
            className="mt-3 grid size-11 place-items-center rounded-full border-2 border-bordo bg-sol font-display text-3xl leading-none text-white shadow-[3px_3px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 motion-reduce:transition-none"
          >
            <span aria-hidden="true">+</span>
          </button>
        ) : null}
      </motion.div>
    </div>
  );
}
