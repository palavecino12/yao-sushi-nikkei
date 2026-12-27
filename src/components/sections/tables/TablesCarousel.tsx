"use client";

// Client Component: mide el scroll horizontal y anima cada tabla según su
// distancia al centro. El arrastre es scroll horizontal nativo (el navegador
// decide el eje y no se le cancela el gesto); en táctil `useSwipeSteps` decide
// a qué tabla acomodarse al soltar, de a una, con un único scroll suave del
// navegador. Con trackpad, el "imán" es CSS (scroll-snap). Motion maneja
// escala, opacidad y giro.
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
import { PromoButton } from "@/components/promos/PromoButton";
import { CarouselArrows } from "@/components/ui/CarouselArrows";
import { PlateIcon } from "@/components/ui/Icons";
import { findPromoPrice, weekdayNames } from "@/data/promos";
import type { SushiTable } from "@/data/tables";
import { formatPrice } from "@/lib/formatPrice";
import { useWeekday } from "@/lib/useWeekday";
import { TableCard } from "./TableCard";
import { TABLE_MOTION } from "./tableMotion";
import { isAndroid, useSwipeSteps } from "./useSwipeSteps";

type TablesCarouselProps = {
  tables: SushiTable[];
  variant?: "daily" | "custom";
  initialPieces?: number;
  onSelectTable?: (pieces: number) => void;
  leavingPieces?: number | null;
  /** "cancel": vuelve con morph compartido; "added": entrada derecha tras viajar al carrito. */
  returnMode?: "cancel" | "added" | null;
  /** `eager` cuando el apartado está por verse. */
  imageLoading?: "eager" | "lazy";
  /** Piezas de la tarjeta que queda cubierta por la animación de retorno. */
  hiddenReturnPieces?: number | null;
  /** Rolls que quedaron guardados en cada tabla para armar. */
  draftFilled?: Record<number, Record<number, string>>;
};

export function TablesCarousel({
  tables,
  variant = "daily",
  initialPieces,
  onSelectTable,
  leavingPieces = null,
  returnMode = null,
  imageLoading = "lazy",
  hiddenReturnPieces = null,
  draftFilled = {},
}: TablesCarouselProps) {
  const isCustom = variant === "custom";
  const carouselLabel = isCustom ? "Tablas para armar" : "Tablas combinadas del día";

  const isLeaving = leavingPieces !== null;
  const isReturning = returnMode !== null;
  const isCancelReturn = returnMode === "cancel";
  const reduceMotion = useReducedMotion();
  // Durante el morph de retorno se bloquea solo el cambio horizontal; el
  // scroll vertical de la página sigue disponible.
  const lockHorizontal = isCancelReturn && !reduceMotion;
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

  const syncActive = useCallback((index: number) => {
    activeIndexRef.current = index;
    setActiveIndex((previous) => (previous === index ? previous : index));
  }, []);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // En escritorio el trackpad puede mover el carrusel con rueda horizontal;
  // durante el morph también se frena, sin interferir con la rueda vertical.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !lockHorizontal) return;

    function blockHorizontalWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
      }
    }

    scroller.addEventListener("wheel", blockHorizontalWheel, {
      passive: false,
    });
    return () => scroller.removeEventListener("wheel", blockHorizontalWheel);
  }, [lockHorizontal]);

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

      const viewport = scroller!.getBoundingClientRect().width;
      const styles = cards.map((card) => getComputedStyle(card));
      const widths = styles.map(
        (style, index) => parseFloat(style.width) || cards[index].offsetWidth,
      );

      // Centra la primera y la última aunque tengan anchos diferentes.
      const paddingLeft = Math.max(0, viewport / 2 - widths[0] / 2);
      const paddingRight = Math.max(
        0,
        viewport / 2 - widths[widths.length - 1] / 2,
      );
      list!.style.paddingLeft = `${paddingLeft}px`;
      list!.style.paddingRight = `${paddingRight}px`;

      // Posiciones con los subpíxeles reales del layout: `offsetLeft` y
      // `offsetWidth` redondean a enteros y dejaban la tabla activa unos
      // píxeles fuera del centro (y por lo tanto apenas inclinada).
      const gapValue = parseFloat(getComputedStyle(list!).columnGap);
      const gap = Number.isFinite(gapValue) ? gapValue : 0;
      const positions: number[] = [];
      let left = paddingLeft;
      cards.forEach((_, index) => {
        const style = styles[index];
        left += parseFloat(style.marginLeft) || 0;
        positions.push(left + widths[index] / 2 - viewport / 2);
        left += widths[index] + (parseFloat(style.marginRight) || 0) + gap;
      });

      positionsRef.current = positions;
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

  const swipe = useSwipeSteps(scrollerRef, positionsRef, reduceMotion, syncActive);
  const cancelSwipe = swipe.cancel;
  const settleSwipe = swipe.settle;

  // Referencia estable para que `memo` evite renderizar las tablas que no cambian.
  const goTo = useCallback(
    (index: number) => {
      if (lockHorizontal) return;
      const target = Math.min(tables.length - 1, Math.max(0, index));
      // Al tocar una tabla vecina, Android viaja al mismo ritmo que al deslizar.
      if (isAndroid()) {
        settleSwipe(target);
        return;
      }
      cancelSwipe();
      scrollerRef.current?.scrollTo({
        left: positionsRef.current[target] ?? 0,
        behavior: reduceMotion ? "instant" : "smooth",
      });
    },
    [cancelSwipe, lockHorizontal, reduceMotion, settleSwipe, tables.length],
  );

  function handleKeyDown(event: React.KeyboardEvent) {
    if (lockHorizontal) return;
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
         {...(lockHorizontal ? {} : swipe.handlers)}
         className={`desk-fade-x select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [-webkit-touch-callout:none] pb-10 pt-3 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden short:pb-8 short:pt-2 snug:pb-8 sm:pb-10 sm:pt-4 desk:pb-8 desk:pt-4 ${
          // Con movimiento reducido el cambio de tabla es instantáneo y durante
          // el morph de retorno no se cambia de tabla: se bloquea el arrastre
          // horizontal nativo sin tocar el gesto vertical de la página.
          reduceMotion || lockHorizontal ? "touch-pan-y" : ""
        } ${isReady ? "opacity-100" : "opacity-0"}`}
      >
        {/* En mobile cada tabla ocupa su ancho real y el gap es menor; el padding lateral se mide en JS. */}
        {/* Las cajas de snap son estables, pero las tablas se superponen para
            que las vecinas queden visibles detrás de la protagonista. */}
        <ul ref={listRef} className="flex w-max gap-0 sm:gap-1.5">
          {tables.map((table, index) => {
            const side = index < activeIndex ? -1 : 1;
            const shouldLeave = isLeaving && index !== activeIndex;
            const shouldEnter = isReturning && index !== activeIndex;
            const isAddedActive =
              returnMode === "added" && index === activeIndex;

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
                  : shouldEnter || isAddedActive
                    ? TABLE_MOTION.neighborEnterDelayS
                    : 0,
                ease: TABLE_MOTION.ease,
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
                   isCustom &&
                   onSelectTable &&
                   returnMode !== "cancel" &&
                   returnMode !== "added" &&
                   index === activeIndex
                     ? `custom-table-${table.pieces}`
                     : undefined
                 }
                 returnFromHorizontal={false}
                  hiddenDuringReturn={
                    returnMode === "cancel" && table.pieces === hiddenReturnPieces
                  }
                  filled={isCustom ? draftFilled[table.pieces] : undefined}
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
  // La promo del día vale solo para las combinadas; también es el precio que va al pedido.
  const day = useWeekday();
  const productId = `table-daily-${table.pieces}`;
  const promoPrice = isCustom || day === null ? undefined : findPromoPrice(productId, day);
  const price = isCustom ? table.customPrice : (promoPrice ?? table.dailyPrice);
  const hasPromo = day !== null && promoPrice !== undefined;
  const promoNote =
    day !== null && hasPromo ? ` · promo ${weekdayNames[day]} (efectivo o transferencia)` : "";

  return (
    <div className="mx-auto mt-1 flex min-h-28 max-w-xl flex-col items-center short:mt-0 short:min-h-24 snug:mt-0 desk:col-start-1 desk:row-start-2 desk:mx-0 desk:mt-8 desk:items-start desk:self-start desklow:mt-4">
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
        {hasPromo && day !== null && (
          <div className="mb-2 short:mb-1 desk:mb-3 desklow:mb-2">
            <PromoButton day={day} />
          </div>
        )}
        <div className="flex items-center justify-center gap-3 px-3 short:gap-2 desk:justify-start desk:gap-4 desk:px-0">
          <div className="flex items-stretch gap-3 short:gap-2">
            <p className="flex flex-col items-center gap-0 font-display leading-none text-white desk:items-start">
              <span className="text-4xl short:text-3xl sm:text-5xl desk:text-6xl desklow:!text-5xl">
                {table.pieces}
              </span>
              <span className="-mt-2 text-xl text-white/70 short:text-lg sm:text-2xl desk:text-3xl desklow:!text-2xl">
                piezas
              </span>
            </p>
            <span
              aria-hidden="true"
              className="h-10 w-px shrink-0 self-center bg-blush short:h-9 sm:h-14 desk:h-16 desklow:!h-14"
            />
          </div>
          <span className="menu-product-price menu-product-price-dark text-3xl short:text-2xl sm:text-4xl desk:text-5xl desklow:!text-3xl">
            {formatPrice(price)}
          </span>
        </div>
        {isCustom ? (
          <button
            type="button"
            onClick={() => onSelectTable?.(table.pieces)}
            className="add-button mt-2.5 desk:mt-6 desklow:mt-3"
          >
            <PlateIcon className="size-6" />
            Armar esta tabla
          </button>
        ) : (
          <AddToOrder
            className="mt-2.5 desk:mt-6 desk:!self-start desklow:mt-3"
            item={{
              id: productId,
              name: `Tabla combinada de ${table.pieces} piezas${promoNote}`,
              price,
              image: table.image,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
