"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import { CarouselArrows } from "@/components/ui/CarouselArrows";
import { rollPhotos, rolls, type Roll } from "@/data/rolls";
import { useMovingLayers } from "@/lib/useMovingLayers";
import { TABLE_MOTION } from "./tableMotion";

const rollCards = rolls.map((roll, index) => ({
  ...roll,
  image: rollPhotos[index % rollPhotos.length],
}));

export const PICKER_IMAGE_SIZES = "(min-width: 1024px) 220px, 42vw";
export const PICKER_IMAGE_QUALITY = 90;

export type RollSourcePose = {
  centerX: number;
  centerY: number;
  side: number; // tamaño real en pantalla, sin contar el giro
  rotation: number; // grados
  src?: string; // archivo que el navegador ya descargó para este roll
};

export type RollsPickerHandle = {
  getRollPose: (rollName: string) => RollSourcePose | undefined;
};

type PoseGetter = () => RollSourcePose | undefined;

type RollsPickerProps = {
  counts: Record<string, number>;
  canAdd: boolean;
  isClosing: boolean;
  enterDelay?: number;
  onAdd: (rollName: string, source?: RollSourcePose) => void;
  onRemove: (rollName: string) => void;
  ref?: Ref<RollsPickerHandle>;
};

/** Carrusel horizontal de rolls con contador para armar la tabla. */
export function RollsPicker({
  counts,
  canAdd,
  isClosing,
  enterDelay = 0,
  onAdd,
  onRemove,
  ref,
}: RollsPickerProps) {
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const positionsRef = useRef<number[]>([]);
  const activeIndexRef = useRef(0);
  const poseGettersRef = useRef(new Map<string, PoseGetter>());

  const registerPose = useCallback(
    (rollName: string, getter: PoseGetter | null) => {
      if (getter) {
        poseGettersRef.current.set(rollName, getter);
      } else {
        poseGettersRef.current.delete(rollName);
      }
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      getRollPose: (rollName) => poseGettersRef.current.get(rollName)?.(),
    }),
    [],
  );
  const layoutVersion = useMotionValue(0);
  const { scrollX } = useScroll({ container: scrollerRef });
  useMovingLayers(scrollerRef, scrollX);
  // Medimos las posiciones de snap para centrar la primera y la última tarjeta,
  // y animamos con un índice fraccional continuo igual que el carrusel de rolls.
  const progress = useTransform(() => {
    layoutVersion.get();
    const positions = positionsRef.current;
    if (positions.length === 0) return 0;

    const x = scrollX.get();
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
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  function goTo(index: number) {
    const target = Math.min(rollCards.length - 1, Math.max(0, index));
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
      End: rollCards.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
  }

  return (
    <div className="relative mt-3 w-full text-ink short:mt-0">
      <CarouselArrows index={activeIndex} total={rollCards.length} noun="Roll" onChange={goTo} />
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { x: "100%", opacity: 0 }}
        animate={
          isClosing
            ? reduceMotion
              ? { opacity: 0 }
              : { x: "100%", opacity: 0 }
            : { x: 0, opacity: 1 }
        }
        transition={{
          duration: reduceMotion
            ? 0.15
            : isClosing
              ? TABLE_MOTION.cancelExitS
              : 0.5,
          delay: reduceMotion || isClosing ? 0 : enterDelay,
          ease: TABLE_MOTION.ease,
        }}
      >
        <div
          ref={scrollerRef}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Rolls para armar la tabla"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className={`desk-fade-x snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain pb-6 pt-10 short:pb-1 short:pt-6 transition-opacity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <ul
            ref={listRef}
            className="flex w-max items-end gap-2 [--roll-w:min(42vw,10rem)] short:[--roll-w:8.5rem]"
          >
            {rollCards.map((roll, index) => {
              const count = counts[roll.name] ?? 0;
              const hasPieces = count > 0;
              const canRemove = count > 0 && !isClosing;
              const canIncrement = canAdd && !isClosing;
              const isActive = index === activeIndex;

              return (
                <li
                  key={roll.name}
                  className={`relative w-[var(--roll-w)] shrink-0 snap-center rounded-3xl p-1.5 shadow-[0_8px_20px_-8px_rgba(18,13,12,0.45)] transition-colors duration-200 motion-reduce:transition-none ${
                    isActive ? "z-20" : "z-0"
                  } ${hasPieces ? "bg-blush" : "bg-white"}`}
                >
                  <RollPickerCard
                    roll={roll}
                    index={index}
                    progress={progress}
                    isActive={isActive}
                    isClosing={isClosing}
                    canIncrement={canIncrement}
                    canRemove={canRemove}
                    count={count}
                    onAdd={onAdd}
                    onRemove={onRemove}
                    registerPose={registerPose}
                    onCenter={() => goTo(index)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

type RollPickerCardProps = {
  roll: Roll & { image: string };
  index: number;
  progress: MotionValue<number>;
  isActive: boolean;
  isClosing: boolean;
  count: number;
  canIncrement: boolean;
  canRemove: boolean;
  onAdd: (rollName: string, source?: RollSourcePose) => void;
  onRemove: (rollName: string) => void;
  registerPose: (rollName: string, getter: PoseGetter | null) => void;
  onCenter: () => void;
};

/** Tarjeta individual: el marco queda derecho y solo el roll gira y se agranda. */
function RollPickerCard({
  roll,
  index,
  progress,
  isActive,
  isClosing,
  count,
  canIncrement,
  canRemove,
  onAdd,
  onRemove,
  registerPose,
  onCenter,
}: RollPickerCardProps) {
  const reduceMotion = useReducedMotion();
  const rollRef = useRef<HTMLDivElement>(null);
  const canPressRoll = !isClosing && (!isActive || canIncrement);

  /*
   * `offset` mide qué tan lejos del centro está este roll, en "tarjetas":
   * 0 = es el protagonista, -1 / 1 = el vecino de cada lado.
   */
  const offset = useTransform(progress, (value) => value - index);

  // Sin movimiento reducido: los vecinos quedan derechos y del mismo tamaño.
  const depth = reduceMotion ? 0 : 1;
  const rotate = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    14 * depth,
    7 * depth,
    0,
    -7 * depth,
    -14 * depth,
  ]);
  const rollScale = useTransform(offset, [-1, -0.5, 0, 0.5, 1], [
    1 - 0.12 * depth,
    1 - 0.04 * depth,
    1 + 0.32 * depth,
    1 - 0.04 * depth,
    1 - 0.12 * depth,
  ]);
  const rollOpacity = useTransform(
    offset,
    [-1, -0.5, 0, 0.5, 1],
    [0.78, 0.92, 1, 0.92, 0.78],
  );

  // Mide dónde está la imagen del roll en pantalla para que la pieza que viaja
  // arranque o termine exactamente ahí (incluido su tamaño y su giro actuales).
  const getSourcePose = useCallback((): RollSourcePose | undefined => {
    const wrapper = rollRef.current;
    if (!wrapper) return undefined;

    const img = wrapper.querySelector("img");
    const image = img ?? wrapper;
    const rect = image.getBoundingClientRect();
    const rotation = rotate.get();
    const radians = (rotation * Math.PI) / 180;
    // El rect de un cuadrado girado es más grande que su lado real.
    const bboxFactor =
      Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians));
    if (bboxFactor === 0) return undefined;

    return {
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      side: rect.width / bboxFactor,
      rotation,
      // Solo sirve si terminó de cargar: la pieza que vuela reutiliza este archivo.
      src: img?.complete && img.naturalWidth > 0 ? img.currentSrc : undefined,
    };
  }, [rotate]);

  // Permite medir la pose de cada roll desde afuera (al devolver una pieza).
  useEffect(() => {
    registerPose(roll.name, getSourcePose);
    return () => registerPose(roll.name, null);
  }, [getSourcePose, registerPose, roll.name]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (isActive) {
            if (canIncrement) onAdd(roll.name, getSourcePose());
          } else {
            onCenter();
          }
        }}
        disabled={!canPressRoll}
        aria-label={
          isActive
            ? `Agregar una pieza de ${roll.name}`
            : `Centrar ${roll.name}`
        }
        className="block w-full rounded-2xl text-center transition-transform duration-150 enabled:cursor-pointer enabled:active:scale-[0.98] disabled:cursor-not-allowed motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <div className="relative aspect-[1.08/1] w-full">
          <motion.div
            ref={rollRef}
            style={{
              scale: rollScale,
              rotate,
              opacity: rollOpacity,
              transformOrigin: "center bottom",
            }}
            className="moving-layer pointer-events-none absolute inset-0 z-10"
          >
            {/* Sombra de contacto debajo del roll, suave y sin recortar la imagen. */}
            <div
              aria-hidden
              className="absolute bottom-[15%] left-1/2 h-[7%] w-[58%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-sm"
            />
            <Image
              src={roll.image}
              alt={`Roll ${roll.name}`}
              fill
              sizes={PICKER_IMAGE_SIZES}
              quality={PICKER_IMAGE_QUALITY}
              loading="eager"
              decoding="sync"
              draggable={false}
              className="scale-[1.15] object-contain drop-shadow-[0_10px_8px_rgba(18,13,12,0.22)]"
            />
          </motion.div>
        </div>

        <p className="-mt-1 mb-0 flex min-h-10 items-center justify-center text-center text-sm font-bold leading-tight sm:text-base">
          {roll.name}
        </p>
      </button>

      <div className="mt-1 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onRemove(roll.name)}
          disabled={!canRemove}
          aria-label={`Quitar una pieza de ${roll.name}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white font-display text-2xl leading-none text-bordo shadow-[2px_2px_0_0_var(--color-ink)] transition-transform enabled:cursor-pointer enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 sm:h-11 sm:w-11"
        >
          −
        </button>
        <span className="w-8 text-center font-display text-2xl leading-none tabular-nums sm:text-3xl">
          {count}
        </span>
        <button
          type="button"
          onClick={() => onAdd(roll.name, getSourcePose())}
          disabled={!canIncrement}
          aria-label={`Agregar una pieza de ${roll.name}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-sol font-display text-2xl leading-none text-white shadow-[2px_2px_0_0_var(--color-ink)] transition-transform enabled:cursor-pointer enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 sm:h-11 sm:w-11"
        >
          +
        </button>
      </div>
    </>
  );
}
