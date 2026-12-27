"use client";

import { Reveal } from "@/components/motion/Reveal";
import { ChevronDownIcon, PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Sparkles } from "@/components/ui/Sparkles";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useSearchParams } from "next/navigation";
import { branches } from "@/data/branches";

/**
 * Primera pantalla: la historia "¿Dónde encontrarnos?". La barra negra con las tres
 * direcciones funciona como índice: cada columna lleva a la pantalla de su sucursal
 * (el `id` de cada <section> es el `slug` de `data/branches.ts`).
 */
export function BranchesIntro() {
  const searchParams = useSearchParams();
  const isReserving = searchParams.get("modo") === "reserva";

  return (
    <section
      id="sucursales"
      aria-label={isReserving ? "Dónde deseás reservar" : "Dónde encontrarnos"}
      className="screen-section branch-screen"
    >
      <div className="relative isolate flex min-h-full flex-col bg-vino pt-6 sm:pt-10">
        <Sparkles variant={1} />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-2 text-center">
          <Reveal className="flex w-full max-w-3xl flex-col items-center">
            <LogoBadge className="bob size-24 sm:size-28" />

            <SectionTitle as="h1" className="title-sticker-light mt-5">
              <span className="relative inline-block pr-[1em]">
                ¿Dónde
                <PinIcon className="bob absolute right-0 -top-[0.3em] h-[1.05em] w-[0.9em] text-sol" />
              </span>{" "}
              {isReserving ? "deseás reservar?" : "encontrarnos?"}
            </SectionTitle>

            <p className="section-subtitle mt-4 text-white">
              Tres locales para que el sushi te quede cerca. Tocá el tuyo y te llevamos.
            </p>

            <nav aria-label="Sucursales" className="mt-7 w-full">
              <ul className="grid grid-cols-3 divide-x-2 divide-white/90 overflow-hidden rounded-2xl bg-ink text-white shadow-[0_5px_0_0_var(--color-sol)]">
                {branches.map((branch) => (
                  <li key={branch.slug} className="flex">
                    <a
                      href={`#${branch.slug}`}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 px-2 py-4 text-center transition-colors hover:bg-sol focus-visible:bg-sol"
                    >
                      <span className="text-[0.72rem] font-bold uppercase leading-tight sm:text-sm">
                        {branch.address}
                      </span>
                      {branch.locality && (
                        <span className="text-[0.68rem] font-medium uppercase leading-tight text-white/80 sm:text-xs">
                          {branch.locality}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </div>

        <a
          href={`#${branches[0].slug}`}
          className="relative z-10 mx-auto mb-5 flex flex-col items-center text-sm font-bold text-white/90"
        >
          Deslizá
          <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
        </a>
      </div>
    </section>
  );
}
