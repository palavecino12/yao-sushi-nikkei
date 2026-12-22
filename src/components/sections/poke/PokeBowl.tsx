"use client";

// Client Component: el bowl de arroz en el centro y los ingredientes en ronda.
// La base de arroz siempre está incluida, así que queda siempre seleccionada;
// al tocar un ingrediente se resalta y aparece su nombre. No tiene scroll
// propio, así que el gesto vertical siempre pasa a la pantalla siguiente.
import { motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import type { PokeIngredient } from "@/data/poke";

type PokeBowlProps = {
  base: PokeIngredient;
  ingredients: PokeIngredient[];
};

/** Distancia del centro a cada ingrediente, en % del ancho de la ronda. */
const RADIUS = 40;

export function PokeBowl({ base, ingredients }: PokeBowlProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeName =
    activeIndex === null ? base.name : ingredients[activeIndex].name;

  return (
    <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center pb-8">
      {/* La ronda es cuadrada y ocupa el lugar libre: se mide contra esta caja (`cqw`/`cqh`). */}
      <div className="flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]">
        <div className="relative aspect-square w-[min(100cqw,100cqh-1.5rem,30rem)]">
          {/* La base va siempre incluida: queda siempre seleccionada. */}
          <div className="absolute inset-[28%] rounded-full border-4 border-ink bg-sol shadow-[0_12px_0_0_var(--color-ink)]">
            <Image
              src={base.image}
              alt={base.name}
              fill
              sizes="(min-width: 640px) 220px, 44vw"
              draggable={false}
              className="scale-110 object-contain"
            />
          </div>

          {ingredients.map((ingredient, index) => {
            const isActive = activeIndex === index;
            // Reparte los ingredientes en ronda, empezando desde arriba.
            const angle = (index / ingredients.length) * Math.PI * 2 - Math.PI / 2;

            return (
              <div
                key={ingredient.name}
                className="absolute size-[26%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(50 + Math.cos(angle) * RADIUS).toFixed(2)}%`,
                  top: `${(50 + Math.sin(angle) * RADIUS).toFixed(2)}%`,
                }}
              >
                <motion.button
                  type="button"
                  aria-label={ingredient.name}
                  aria-pressed={isActive}
                  onClick={() => setActiveIndex(isActive ? null : index)}
                  animate={{ scale: isActive ? 1.12 : 1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative size-full cursor-pointer rounded-full border-2 transition-colors ${
                    isActive
                      ? "border-ink bg-sol shadow-[5px_6px_0_0_var(--color-ink)]"
                      : "border-bordo/30 bg-white/80"
                  }`}
                >
                  <Image
                    src={ingredient.image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 125px, 26vw"
                    draggable={false}
                    className="scale-[1.35] object-contain"
                  />
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="mt-2">
        <span className="menu-product-name text-3xl short:text-2xl sm:text-4xl">
          {activeName}
        </span>
      </p>
    </div>
  );
}
