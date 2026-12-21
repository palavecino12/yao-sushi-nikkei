"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";

type HotRoll = {
  name: string;
  description: string;
  image: string;
};

type HotRollsShowcaseProps = {
  hotRolls: HotRoll[];
};

export function HotRollsShowcase({ hotRolls }: HotRollsShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const active = hotRolls[activeIndex];

  function toggle() {
    setActiveIndex((index) => (index + 1) % hotRolls.length);
  }

  return (
    <div className="mt-4 short:mt-1 sm:mt-6">
      <div className="relative mx-auto flex h-[min(62vw,18rem)] w-full max-w-lg items-center justify-center short:h-[min(52vw,14rem)]">
        {/* Aura roja tipo sombra detrás del roll activo, que aumenta y baja. */}
        <motion.div
          aria-hidden
          animate={
            reduceMotion
              ? undefined
              : { scale: [0.9, 1.1, 0.9], opacity: [0.65, 1, 0.65] }
          }
          transition={
            reduceMotion
              ? undefined
              : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
          }
          className="pointer-events-none absolute inset-0 z-0 m-auto size-[min(82vw,22rem)] rounded-full bg-[radial-gradient(circle,rgba(227,34,39,0.42)_0%,rgba(227,34,39,0.16)_48%,rgba(227,34,39,0)_72%)] short:size-[min(70vw,18rem)]"
        />

        {!reduceMotion && <Steam />}

        {hotRolls.map((roll, index) => {
          const isActive = index === activeIndex;

          return (
            <motion.button
              key={roll.name}
              type="button"
              onClick={toggle}
              aria-label={roll.name}
              aria-pressed={isActive}
              animate={
                reduceMotion
                  ? {
                      x: isActive ? 0 : "46%",
                      y: isActive ? 0 : "-12%",
                      scale: isActive ? 1 : 0.62,
                      rotate: 0,
                      opacity: isActive ? 1 : 0.75,
                    }
                  : {
                      x: isActive ? 0 : "46%",
                      y: isActive ? 0 : "-12%",
                      scale: isActive ? 1 : 0.62,
                      rotate: isActive ? -5 : 14,
                      opacity: isActive ? 1 : 0.8,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 22, mass: 0.7 }
              }
              style={{ zIndex: isActive ? 20 : 10 }}
              className="absolute aspect-square w-[min(62vw,18rem)] cursor-pointer short:w-[min(52vw,14rem)]"
            >
              {/* El activo tiene un vaivén suave; el padre maneja el intercambio. */}
              <motion.span
                animate={
                  !reduceMotion && isActive
                    ? { y: [0, -5, 0] }
                    : { y: 0 }
                }
                transition={
                  !reduceMotion && isActive
                    ? {
                        repeat: Infinity,
                        duration: 3.2,
                        ease: "easeInOut",
                      }
                    : { duration: 0.2 }
                }
                className="relative block size-full"
              >
                {/* Sombra de contacto suave debajo del roll. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-[15%] left-1/2 h-[7%] w-[56%] -translate-x-1/2 rounded-[50%] bg-ink/20 blur-md"
                />
                <Image
                  src={roll.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 288px, 62vw"
                  draggable={false}
                  className="z-10 scale-[1.25] object-contain drop-shadow-[0_14px_10px_rgba(18,13,12,0.26)]"
                />
              </motion.span>
            </motion.button>
          );
        })}
      </div>

      {/* Nombre y descripción del hot roll activo. */}
      <div
        aria-live="polite"
        className="mx-auto mb-2 mt-3 flex min-h-28 max-w-md justify-center px-4 text-center short:min-h-24"
      >
        <motion.div
          key={active.name}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <h4 className="font-display text-3xl uppercase text-bordo short:text-2xl sm:text-4xl">
            {active.name}
          </h4>
          <p className="mx-auto mt-2 max-w-72 text-sm short:mt-1 short:text-xs sm:text-base">
            {active.description}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

/** Vaporcitos finitos que suben desde el roll. */
function Steam() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-0 z-30 flex -translate-x-1/2 gap-3"
    >
      {[0, 1, 2].map((index) => (
        <motion.svg
          key={index}
          viewBox="0 0 20 40"
          className="h-10 w-5 text-bordo/20"
          fill="none"
          animate={{ y: [8, -10], opacity: [0, 0.9, 0] }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            delay: index * 0.55,
            ease: "easeInOut",
          }}
        >
          <path
            d="M10 36 C 1 27, 19 20, 10 4"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </motion.svg>
      ))}
    </div>
  );
}
