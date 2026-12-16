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
import { useEffect, useRef, useState } from "react";
import type { SushiTable } from "@/data/tables";
import { formatPrice } from "@/lib/formatPrice";
import { EmptyTableCard } from "./EmptyTableCard";
import { TableCard } from "./TableCard";

type TablesCarouselProps = {
  tables: SushiTable[];
  variant?: "daily" | "custom";
};

export function TablesCarousel({ tables, variant = "daily" }: TablesCarouselProps) {
  const isCustom = variant === "custom";
  const carouselLabel = isCustom ? "Tablas para armar" : "Tablas combinadas del día";
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const positionsRef = useRef<number[]>([]);
  const activeIndexRef = useRef(0);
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
    if (positions.length === 0) return 0;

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

  const [activeIndex, setActiveIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);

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

  useEffect(() => {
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
    scroller.scrollTo({
      left: positionsRef.current[activeIndexRef.current] ?? 0,
      behavior: "instant",
    });
    setIsReady(true);

    // Si cambia el tamaño (por ejemplo, al girar el teléfono) se mantiene centrada la misma tabla.
    const observer = new ResizeObserver(() => {
      const current = activeIndexRef.current;
      measure();
      scroller.scrollTo({
        left: positionsRef.current[current] ?? 0,
        behavior: "instant",
      });
    });
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [layoutVersion]);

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
    <div className="relative mt-2 w-full [--card-w:min(62vw,16rem)]">
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label={carouselLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-8 pt-4 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${isReady ? "opacity-100" : "opacity-0"}`}
      >
        {/* En mobile cada tabla ocupa su ancho real y el gap es menor; el padding lateral se mide en JS. */}
        <ul ref={listRef} className="flex w-max gap-6 sm:gap-1.5">
          {tables.map((table, index) => (
            <li
              key={table.pieces}
              aria-label={`${table.pieces} piezas`}
              className={`shrink-0 snap-center sm:w-[var(--card-w)] ${index === 0 ? "mr-6 sm:mr-0" : ""}`}
            >
              {isCustom ? (
                <EmptyTableCard
                  table={table}
                  index={index}
                  progress={progress}
                  isActive={index === activeIndex}
                  onSelect={() => goTo(index)}
                />
              ) : (
                <TableCard
                  table={table}
                  index={index}
                  progress={progress}
                  isActive={index === activeIndex}
                  onSelect={() => goTo(index)}
                />
              )}
            </li>
          ))}
        </ul>
      </div>

      <TableInfo table={tables[activeIndex]} variant={variant} />
    </div>
  );
}

/** Piezas y precio de la tabla activa. Se anima aparte del carrusel. */
function TableInfo({
  table,
  variant,
}: {
  table: SushiTable;
  variant: "daily" | "custom";
}) {
  const reduceMotion = useReducedMotion();
  const isCustom = variant === "custom";
  const price = isCustom ? table.customPrice : table.dailyPrice;

  return (
    <div className="mx-auto mt-3 flex min-h-28 max-w-xl justify-center">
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
          <span
            className={`title-sticker text-5xl sm:text-6xl ${
              isCustom ? "" : "title-sticker-light"
            }`}
          >
            {table.pieces}
          </span>
          <span className="font-display text-2xl">piezas</span>
        </p>
        <p
          className={`mt-2 rounded-full bg-white px-5 py-1 font-display text-2xl leading-tight text-bordo sm:text-3xl ${
            isCustom ? "border-2 border-bordo" : ""
          }`}
        >
          {formatPrice(price)}
        </p>
      </motion.div>
    </div>
  );
}
