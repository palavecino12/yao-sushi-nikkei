"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

export const HOT_ROLL_IMAGE_SIZES = "(min-width: 1024px) 650px, 90vw";
export const HOT_ROLL_IMAGE_QUALITY = 90;

type HotRoll = {
  name: string;
  description: string;
  image: string;
};

type HotRollsShowcaseProps = {
  hotRolls: HotRoll[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  imageLoading: "eager" | "lazy";
};

export function HotRollsShowcase({
  hotRolls,
  activeIndex,
  onActiveChange,
  imageLoading,
}: HotRollsShowcaseProps) {
  const reduceMotion = useReducedMotion();
  // Aura, vapor y vaivén corren sin fin: solo mientras la pantalla se ve.
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  const isLooping = !reduceMotion && inView;

  function toggle() {
    onActiveChange((activeIndex + 1) % hotRolls.length);
  }

  return (
    <div ref={stageRef} className="relative mx-auto flex h-full w-full max-w-lg items-center justify-center desk:max-w-none">
      {/* Aura roja tipo sombra detrás del roll activo, que aumenta y baja. */}
      <motion.div
        aria-hidden
        animate={
          isLooping
            ? { scale: [0.9, 1.1, 0.9], opacity: [0.65, 1, 0.65] }
            : { scale: 0.9, opacity: 0.65 }
        }
        transition={
          isLooping
            ? { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0 }
        }
        className="pointer-events-none absolute inset-0 z-0 m-auto size-[min(82vw,22rem)] rounded-full bg-[radial-gradient(circle,rgba(227,34,39,0.42)_0%,rgba(227,34,39,0.16)_48%,rgba(227,34,39,0)_72%)] short:size-[min(70vw,18rem)]"
      />

      {isLooping && <Steam />}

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
            className="absolute aspect-square w-[var(--roll-stage)] cursor-pointer"
          >
            {/* El activo tiene un vaivén suave; el padre maneja el intercambio. */}
            <motion.span
              animate={
                isLooping && isActive
                  ? { y: [0, -5, 0] }
                  : { y: 0 }
              }
              transition={
                isLooping && isActive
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
                sizes={HOT_ROLL_IMAGE_SIZES}
                quality={HOT_ROLL_IMAGE_QUALITY}
                loading={imageLoading}
                decoding="sync"
                draggable={false}
                className="z-10 scale-[1.25] object-contain drop-shadow-[0_14px_10px_rgba(18,13,12,0.26)]"
              />
            </motion.span>
          </motion.button>
        );
      })}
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
