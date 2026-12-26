"use client";

// Client Component: mide el scroll horizontal y anima cada roll según su
// distancia al centro. El deslizamiento y el "imán" al centro son CSS nativo
// (scroll-snap); Motion suaviza el seguimiento y maneja escala, opacidad y giro.
import {
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CarouselArrows } from "@/components/ui/CarouselArrows";
import { rollPhotos, type Roll } from "@/data/rolls";
import { useMovingLayers } from "@/lib/useMovingLayers";
import { RollCard } from "./RollCard";

type RollsCarouselProps = {
  rolls: Roll[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  imageLoading: "eager" | "lazy";
};

export function RollsCarousel({
  rolls,
  activeIndex,
  onActiveChange,
  imageLoading,
}: RollsCarouselProps) {
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const positionsRef = useRef<number[]>([]);
  const activeIndexRef = useRef(activeIndex);
  const layoutVersion = useMotionValue(0);
  const { scrollX } = useScroll({ container: scrollerRef });
  // El gesto táctil ya tiene interpolación nativa. Seguir un spring agregaba
  // retraso visual y hacía que las tarjetas terminaran después del snap.
  const cardScrollX = scrollX;
  const rootRef = useRef<HTMLDivElement>(null);
  useMovingLayers(rootRef, scrollX);

  // Las posiciones de snap se miden para centrar la primera y la última aunque
  // el ancho visible cambie, y la animación usa un índice fraccional continuo.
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

      // Centra la primera y la última aunque el ancho de pantalla cambie.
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

    // Si cambia el tamaño (por ejemplo, al girar el teléfono) se mantiene
    // centrado el mismo roll.
    // Solo importa el ancho: un cambio de alto no mueve las posiciones y
    // recentrar en ese momento cortaría el gesto.
    let width = scroller.clientWidth;
    const observer = new ResizeObserver(() => {
      if (scroller.clientWidth === width) return;
      width = scroller.clientWidth;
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
    if (index !== activeIndexRef.current) onActiveChange(index);
  });

  function goTo(index: number) {
    const target = Math.min(rolls.length - 1, Math.max(0, index));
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
      End: rolls.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
  }

  return (
    <div ref={rootRef} className="relative h-full w-full">
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Rolls"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`snap-x snap-mandatory select-none overflow-x-auto overflow-y-hidden overscroll-x-contain desk-fade-x pb-10 pt-8 transition-opacity desk:py-[calc(var(--roll-stage)*0.15)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden short:pb-5 short:pt-4 ${isReady ? "opacity-100" : "opacity-0"}`}
      >
        <ul ref={listRef} className="flex w-max">
          {rolls.map((roll, index) => (
            <li
              key={roll.name}
              aria-label={roll.name}
              className="-ml-16 w-[var(--roll-stage)] shrink-0 snap-center first:ml-0 sm:-ml-20 desk:-ml-[calc(var(--roll-stage)*0.2)] desk:first:ml-0"
            >
              <RollCard
                roll={roll}
                index={index}
                image={rollPhotos[index % rollPhotos.length]}
                progress={progress}
                isActive={index === activeIndex}
                onSelect={() => goTo(index)}
                loading={imageLoading}
              />
            </li>
          ))}
        </ul>
      </div>
      <CarouselArrows index={activeIndex} total={rolls.length} noun="Roll" onChange={goTo} />
      <p aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden text-center font-display text-lg text-bordo desk:block">
        {activeIndex + 1} / {rolls.length}
      </p>
    </div>
  );
}
