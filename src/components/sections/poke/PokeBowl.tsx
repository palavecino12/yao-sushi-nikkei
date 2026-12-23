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
    <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center pb-8 desk:contents">
      {/* La ronda es cuadrada y ocupa el lugar libre: se mide contra esta caja (`cqw`/`cqh`). */}
      <div className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center [container-type:size] desk:col-start-2 desk:row-span-full desk:row-start-1 desk:h-full">
        <div className="relative aspect-square w-[min(100cqw,100cqh-1.5rem,30rem)] desk:w-[min(100cqw,100cqh-1.5rem,40rem)]">
          {/* La base va siempre incluida: queda siempre seleccionada. */}
          <div className="absolute inset-[28%] rounded-full border-4 border-ink bg-sol shadow-[0_12px_0_0_var(--color-ink)]">
            <Image
              src={base.image}
              alt={base.name}
              fill
              sizes="(min-width: 1024px) 320px, 50vw"
              quality={90}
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
                    sizes="(min-width: 1024px) 230px, 36vw"
                    quality={90}
                    draggable={false}
                    className="scale-[1.35] object-contain"
                  />
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center desk:col-start-1 desk:row-start-4 desk:mt-10 desk:items-start">
      <p aria-live="polite" className="mt-2 desk:mt-0">
        <span className="menu-product-name text-3xl short:text-2xl sm:text-4xl desk:text-6xl">
          {activeName}
        </span>
      </p>
      {/* Lista de ingredientes: en escritorio también se elige por nombre. */}
      <ul className="mt-6 hidden max-w-sm flex-wrap gap-2 desk:flex">
        {ingredients.map((ingredient, index) => (
          <li key={ingredient.name}>
            <button
              type="button"
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(activeIndex === index ? null : index)}
              className="cursor-pointer rounded-full border-2 border-bordo bg-white px-4 py-1.5 text-sm font-bold text-bordo transition-colors hover:bg-blush aria-pressed:border-ink aria-pressed:bg-bordo aria-pressed:text-white aria-pressed:shadow-[3px_3px_0_0_var(--color-ink)]"
            >
              {ingredient.name}
            </button>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
