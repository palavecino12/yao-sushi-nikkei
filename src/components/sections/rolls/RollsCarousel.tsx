"use client";

// Client Component: mide el scroll horizontal y anima cada roll según su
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
import { rollPhotos, type Roll } from "@/data/rolls";
import { RollCard } from "./RollCard";

export function RollsCarousel({ rolls }: { rolls: Roll[] }) {
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const positionsRef = useRef<number[]>([]);
  const activeIndexRef = useRef(0);
  const layoutVersion = useMotionValue(0);
  const { scrollX } = useScroll({ container: scrollerRef });
  // Las tarjetas acompañan el scroll con un leve retardo y se asientan suaves.
  const smoothScrollX = useSpring(scrollX, {
    stiffness: 120,
    damping: 20,
    mass: 0.6,
  });
  const cardScrollX = reduceMotion ? scrollX : smoothScrollX;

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
    <div className="relative mt-1 w-full [--card-w:min(70vw,18rem)] short:[--card-w:min(56vw,15rem)]">
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Rolls"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={`snap-x snap-mandatory touch-pan-x select-none overflow-x-auto overflow-y-hidden overscroll-x-contain overscroll-y-none pb-10 pt-8 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden short:pb-5 short:pt-4 ${isReady ? "opacity-100" : "opacity-0"}`}
      >
        <ul ref={listRef} className="flex w-max">
          {rolls.map((roll, index) => (
            <li
              key={roll.name}
              aria-label={roll.name}
              className="-ml-16 w-[var(--card-w)] shrink-0 snap-center first:ml-0 sm:-ml-20"
            >
              <RollCard
                roll={roll}
                index={index}
                image={rollPhotos[index % rollPhotos.length]}
                progress={progress}
                isActive={index === activeIndex}
                onSelect={() => goTo(index)}
              />
            </li>
          ))}
        </ul>
      </div>

      <RollInfo roll={rolls[activeIndex]} />
    </div>
  );
}

/** Nombre y descripción del roll activo. Se anima aparte del carrusel. */
function RollInfo({ roll }: { roll: Roll }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mx-auto mt-0 flex min-h-32 max-w-xl justify-center px-4 short:min-h-24">
      <motion.div
        key={roll.name}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col items-center text-center"
      >
        <h3 className="menu-product-name text-4xl short:text-3xl sm:text-5xl">{roll.name}</h3>
        <p className="mt-3 text-sm short:mt-2 short:text-xs sm:text-base">{roll.description}</p>
      </motion.div>
    </div>
  );
}
