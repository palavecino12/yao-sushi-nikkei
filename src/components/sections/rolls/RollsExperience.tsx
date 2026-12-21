"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useRef, useState } from "react";
import { extraSauces, hotRolls, rolls } from "@/data/rolls";
import { HotRollsShowcase } from "./HotRollsShowcase";
import { RollsCarousel } from "./RollsCarousel";

type Mode = "rolls" | "hot";

const tabs: { value: Mode; label: string }[] = [
  { value: "rolls", label: "Rolls" },
  { value: "hot", label: "Hot Rolls" },
];

/** Pestañas con los títulos + intercambio de contenido sin tocar el fondo. */
export function RollsExperience() {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("rolls");
  const [direction, setDirection] = useState(1);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const nextIndex = (moves[event.key] + tabs.length) % tabs.length;
    selectMode(tabs[nextIndex].value);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-full w-full flex-col items-center justify-center py-4 short:py-2 sm:py-5">
      <h2 className="sr-only">Rolls</h2>

      <LayoutGroup>
        <div
          role="tablist"
          aria-label="Categorías de rolls"
          className="flex items-center justify-center gap-1 px-2 sm:gap-2"
        >
          {tabs.map((tab, index) => {
            const isActive = tab.value === mode;
            return (
              <button
                key={tab.value}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`rolls-tab-${tab.value}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="rolls-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => selectMode(tab.value)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className="relative cursor-pointer rounded-2xl px-2.5 py-1.5 font-display text-3xl leading-none sm:px-4 sm:py-2 sm:text-5xl lg:text-6xl"
              >
                {isActive && (
                  <motion.span
                    layoutId="rolls-tab-indicator"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl border-2 border-bordo bg-blush shadow-[3px_3px_0_0_var(--color-ink)]"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 38 }
                    }
                  />
                )}
                <span
                  className={`relative z-10 whitespace-nowrap ${
                    isActive
                      ? "title-sticker"
                      : "text-bordo/55 transition-colors hover:text-bordo"
                  }`}
                >
                  {tab.value === "hot" ? (
                    <>
                      <span className={isActive ? "text-sol" : "text-sol/60"}>Hot</span> Rolls
                    </>
                  ) : (
                    tab.label
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={mode}
          id="rolls-panel"
          role="tabpanel"
          aria-labelledby={`rolls-tab-${mode}`}
          custom={direction}
          variants={panelVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: reduceMotion ? 0.15 : 0.28,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex min-h-[29.5rem] w-full flex-col justify-center short:min-h-[21.5rem] sm:min-h-[30rem]"
        >
          {mode === "rolls" ? (
            <RollsCarousel rolls={rolls} />
          ) : (
            <HotRollsShowcase hotRolls={hotRolls} />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="relative mx-auto mt-4 w-full max-w-6xl px-4 text-center short:mt-3">
        <h3 className="font-display text-2xl text-bordo short:text-xl sm:text-3xl">
          Salsas adicionales
        </h3>
        <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          {extraSauces.map((sauce) => (
            <li
              key={sauce}
              className="rounded-full border-2 border-bordo bg-white px-4 py-1.5 text-sm font-bold short:py-1 sm:px-5 sm:py-2 sm:text-base"
            >
              {sauce}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
