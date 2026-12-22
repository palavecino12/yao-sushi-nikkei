"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useState } from "react";
import { ModeSwitch } from "@/components/ui/ModeSwitch";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { hotRolls, rolls } from "@/data/rolls";
import { HotRollsShowcase } from "./HotRollsShowcase";
import { RollsCarousel } from "./RollsCarousel";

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

  const activeRoll = mode === "rolls" ? rolls[rollIndex] : hotRolls[hotIndex];

  const panelVariants: Variants = {
    enter: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * 28 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -28 },
  };

  function selectMode(nextMode: Mode) {
    if (nextMode === mode) return;
    setDirection(nextMode === "hot" ? 1 : -1);
    setMode(nextMode);
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-full w-full flex-col items-center justify-center py-4 short:py-2 sm:py-5">
      <SectionTitle className="mb-3 short:mb-2">Rolls</SectionTitle>
      <ModeSwitch
        label="Tipo de roll"
        options={modeOptions}
        value={mode}
        onChange={selectMode}
        layoutId="rolls-mode-indicator"
      />

      {/*
       * El stage visual tiene la misma altura en los dos modos y la info vive
       * fuera del intercambio: así el nombre no se mueve al cambiar de tipo.
       */}
      <div className="mt-2 flex w-full flex-col items-center [--roll-stage:min(70vw,18rem)] short:mt-1 short:[--roll-stage:min(56vw,15rem)] sm:mt-3">
        <div className="flex h-[calc(var(--roll-stage)_+_4.5rem)] w-full items-center justify-center short:h-[calc(var(--roll-stage)_+_2.25rem)]">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={mode}
              id="rolls-panel"
              custom={direction}
              variants={panelVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reduceMotion ? 0.15 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex h-full w-full justify-center"
            >
              {mode === "rolls" ? (
                <RollsCarousel
                  rolls={rolls}
                  activeIndex={rollIndex}
                  onActiveChange={setRollIndex}
                />
              ) : (
                <HotRollsShowcase
                  hotRolls={hotRolls}
                  activeIndex={hotIndex}
                  onActiveChange={setHotIndex}
                />
              )}
            </motion.div>
          </AnimatePresence>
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
    <div className="mx-auto mt-1 flex min-h-32 w-full max-w-xl justify-center px-4 short:mt-0 short:min-h-28">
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
        <h3 className="menu-product-name text-4xl short:text-3xl sm:text-5xl">
          {roll.name}
        </h3>
        <p className="mt-3 text-sm short:mt-2 short:text-xs sm:text-base">
          {roll.description}
        </p>
      </motion.div>
    </div>
  );
}
