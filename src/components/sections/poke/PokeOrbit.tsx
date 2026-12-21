"use client";

// Client Component: los ingredientes giran alrededor de la base de arroz
// siguiendo un scroller vertical invisible. El scroll y el snap son nativos;
// Motion suaviza el progreso y calcula la posición de cada ingrediente en la
// órbita. La franja derecha queda libre para scrollear la página.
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
import type { PokeIngredient } from "@/data/poke";
import { PokeOrbitItem } from "./PokeOrbitItem";

export function PokeOrbit({ ingredients }: { ingredients: PokeIngredient[] }) {
  const reduceMotion = useReducedMotion();
  const orbitRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemHeightRef = useRef(0);
  const activeIndexRef = useRef(0);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const itemHeight = useMotionValue(1);
  const { scrollY } = useScroll({ container: scrollerRef });
  // Los ingredientes acompañan el scroll con un leve retardo y se asientan suaves.
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 180,
    damping: 24,
    mass: 0.4,
  });
  const orbitScrollY = reduceMotion ? scrollY : smoothScrollY;
  const progress = useTransform(() => {
    const height = itemHeight.get();
    return height > 0 ? orbitScrollY.get() / height : 0;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const orbit = orbitRef.current;
    const scroller = scrollerRef.current;
    if (!orbit || !scroller) return;

    function measure() {
      const height = orbit!.clientHeight;
      const width = orbit!.clientWidth;
      if (height === 0 || width === 0) return;

      itemHeightRef.current = height;
      itemHeight.set(height);
      // El radio horizontal llega al centro de la pantalla; el vertical se
      // limita para que la órbita no se salga de pantalla en desktop.
      rx.set((width / 2) );
      ry.set(Math.min(width / 2, height * 0.34));

      scroller!.scrollTo({
        top: activeIndexRef.current * height,
        behavior: "instant",
      });
      setIsReady(true);
    }

    measure();

    // Si cambia el tamaño (por ejemplo, al girar el teléfono) se mantiene
    // enfocado el mismo ingrediente.
    const observer = new ResizeObserver(measure);
    observer.observe(orbit);

    return () => observer.disconnect();
  }, [itemHeight, rx, ry]);

  useMotionValueEvent(scrollY, "change", (value) => {
    const height = itemHeightRef.current;
    if (height === 0) return;

    const index = Math.min(
      ingredients.length - 1,
      Math.max(0, Math.round(value / height)),
    );
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  function goTo(index: number) {
    const target = Math.min(ingredients.length - 1, Math.max(0, index));
    scrollerRef.current?.scrollTo({
      top: target * itemHeightRef.current,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowUp: activeIndex - 1,
      ArrowDown: activeIndex + 1,
      Home: 0,
      End: ingredients.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
  }

  return (
    <div
      ref={orbitRef}
      className="absolute inset-0 [--ingredient-size:min(34vw,10.5rem)]"
    >
      {/* Capa visual de la órbita: no intercepta gestos. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity ${isReady ? "opacity-100" : "opacity-0"}`}
      >
        {ingredients.map((ingredient, index) => (
          <PokeOrbitItem
            key={ingredient.name}
            ingredient={ingredient}
            index={index}
            total={ingredients.length}
            progress={progress}
            rx={rx}
            ry={ry}
            isActive={index === activeIndex}
          />
        ))}
      </div>

      {/* Zona central de scroll vertical. La franja derecha queda libre para
          scrollear la página entre secciones. */}
      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Ingredientes del poke"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="absolute inset-y-0 left-0 right-14 z-20 snap-y snap-mandatory touch-pan-y select-none overflow-y-auto overscroll-y-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:right-16"
      >
        {ingredients.map((ingredient) => (
          <div
            key={ingredient.name}
            aria-hidden
            className="h-full snap-start"
          />
        ))}
      </div>

      <OrbitInfo ingredient={ingredients[activeIndex]} />
    </div>
  );
}

/** Nombre del ingrediente activo, fijo debajo del punto de enfoque. */
function OrbitInfo({ ingredient }: { ingredient: PokeIngredient }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute left-1/2 top-[calc(50%+4.6rem)] z-30 w-full max-w-xs -translate-x-1/2 px-4 text-center sm:top-[calc(50%+5.6rem)]">
      <motion.h3
        key={ingredient.name}
        aria-live="polite"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="title-sticker title-sticker-light text-3xl drop-shadow-[0_3px_0_rgba(18,13,12,1)] sm:text-4xl"
      >
        {ingredient.name}
      </motion.h3>
    </div>
  );
}
