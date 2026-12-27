"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";
import { useRef, useState } from "react";
import { ModeSwitch } from "@/components/ui/ModeSwitch";
import { CarouselArrows } from "@/components/ui/CarouselArrows";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { hotRolls, rollPhotos, rolls } from "@/data/rolls";
import { usePreloadImages } from "@/lib/usePreloadImages";
import {
  HOT_ROLL_IMAGE_QUALITY,
  HOT_ROLL_IMAGE_SIZES,
  HotRollsShowcase,
} from "./HotRollsShowcase";
import { ROLL_IMAGE_QUALITY, ROLL_IMAGE_SIZES } from "./RollCard";
import { RollsCarousel } from "./RollsCarousel";

const rollSectionImages = [
  ...rollPhotos.map((src) => ({ src, sizes: ROLL_IMAGE_SIZES, quality: ROLL_IMAGE_QUALITY })),
  ...hotRolls.map((roll) => ({
    src: roll.image,
    sizes: HOT_ROLL_IMAGE_SIZES,
    quality: HOT_ROLL_IMAGE_QUALITY,
  })),
];

type Mode = "rolls" | "hot";

const modeOptions: { value: Mode; label: string }[] = [
  { value: "rolls", label: "Clásicos" },
  { value: "hot", label: "Hot" },
];

/** Título, selector Clásicos / Hot e intercambio de contenido sin tocar el fondo. */
export function RollsExperience() {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("rolls");
  const [direction, setDirection] = useState(1);
  // Cada modo conserva su roll activo y la info compartida se arma con él.
  const [rollIndex, setRollIndex] = useState(0);
  const [hotIndex, setHotIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const imageLoading = usePreloadImages(rootRef, rollSectionImages) ? "eager" : "lazy";

  const activeRoll = mode === "rolls" ? rolls[rollIndex] : hotRolls[hotIndex];

  function selectMode(nextMode: Mode) {
    if (nextMode === mode) return;
    setDirection(nextMode === "hot" ? 1 : -1);
    setMode(nextMode);
  }

  return (
    <div ref={rootRef} className="relative z-10 mx-auto flex min-h-full w-full flex-col items-center justify-center py-4 short:py-2 sm:py-5 desk:grid desk:max-w-[84rem] desk:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] desk:grid-rows-[1fr_auto_auto_auto_1fr] desk:content-center desk:items-start desk:justify-items-start desk:gap-x-8 desk:px-8">
      <SectionLabel className="mb-5 short:mb-3 desk:col-start-1 desk:row-start-2 desk:mb-6">Rolls</SectionLabel>
      <div className="desk:col-start-1 desk:row-start-3">
      <ModeSwitch
        label="Tipo de roll"
        options={modeOptions}
        value={mode}
        onChange={selectMode}
        layoutId="rolls-mode-indicator"
      />
      </div>

      {/*
       * El stage visual tiene la misma altura en los dos modos y la info vive
       * fuera del intercambio: así el nombre no se mueve al cambiar de tipo.
       */}
      <div className="mt-2 flex w-full flex-col items-center [--roll-stage:min(70vw,18rem)] short:mt-1 short:[--roll-stage:min(56vw,15rem)] sm:mt-3 desk:contents desk:[--roll-stage:min(56svh,30rem,34vw)]">
        <div className="relative isolate flex h-[calc(var(--roll-stage)_+_4.5rem)] w-full items-center justify-center short:h-[calc(var(--roll-stage)_+_2.25rem)] desk:col-start-2 desk:row-span-full desk:row-start-1 desk:h-[calc(var(--roll-stage)_*_1.3)] desk:min-w-0 desk:self-center">
          {/* El sol del logo como pedestal del roll protagonista (escritorio). */}
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 -z-10 hidden size-[calc(var(--roll-stage)_*_0.94)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sol shadow-[10px_10px_0_0_var(--color-bordo)] desk:block" />
          {/* Los dos modos quedan montados para que sus imágenes puedan cargar
              antes del cambio, como las dos caras de las tablas. */}
          <motion.div
            id="rolls-panel"
            initial={false}
            animate={
              mode === "rolls"
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: reduceMotion ? 0 : -direction * 28 }
            }
            transition={{
              duration: reduceMotion ? 0.15 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-hidden={mode !== "rolls"}
            style={{
              zIndex: mode === "rolls" ? 1 : 0,
              pointerEvents: mode === "rolls" ? "auto" : "none",
            }}
            className="absolute inset-0 flex h-full w-full items-center justify-center"
          >
            <RollsCarousel
              rolls={rolls}
              activeIndex={rollIndex}
              onActiveChange={setRollIndex}
              imageLoading={imageLoading}
            />
          </motion.div>
          <motion.div
            initial={false}
            animate={
              mode === "hot"
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: reduceMotion ? 0 : direction * 28 }
            }
            transition={{
              duration: reduceMotion ? 0.15 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-hidden={mode !== "hot"}
            style={{
              zIndex: mode === "hot" ? 1 : 0,
              pointerEvents: mode === "hot" ? "auto" : "none",
            }}
            className="absolute inset-0 flex h-full w-full items-center justify-center"
          >
            <HotRollsShowcase
              hotRolls={hotRolls}
              activeIndex={hotIndex}
              onActiveChange={setHotIndex}
              imageLoading={imageLoading}
            />
          </motion.div>
          {mode === "hot" && (
            <CarouselArrows index={hotIndex} total={hotRolls.length} noun="Hot roll" onChange={setHotIndex} />
          )}
        </div>

        <RollInfo roll={activeRoll} />
      </div>
    </div>
  );
}

/** Nombre y descripción del roll activo, iguales en los dos modos. */
function RollInfo({ roll }: { roll: { name: string; description: string } }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mx-auto mt-1 flex min-h-32 w-full max-w-xl justify-center px-4 short:mt-0 short:min-h-28 desk:col-start-1 desk:row-start-4 desk:mx-0 desk:mt-10 desk:min-h-56 desk:justify-start desk:px-0">
      <motion.div
        key={roll.name}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col items-center text-center desk:items-start desk:text-left"
      >
        <h3 className="menu-product-name text-4xl short:text-3xl sm:text-5xl desk:text-[clamp(3rem,5vw,4.75rem)] desk:leading-[0.95]">
          {roll.name}
        </h3>
        <p className="mt-3 text-sm short:mt-2 short:text-xs sm:text-base desk:mt-5 desk:max-w-sm desk:text-lg desk:leading-relaxed">
          {roll.description}
        </p>
      </motion.div>
    </div>
  );
}
