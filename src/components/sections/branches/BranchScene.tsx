"use client";

import { useEffect, useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Sparkles } from "@/components/ui/Sparkles";
import { Swirl } from "@/components/ui/Swirl";
import type { Branch } from "@/data/branches";
import { BranchActions } from "./BranchActions";
import { BranchMap } from "./BranchMap";

type BranchSceneProps = {
  branch: Branch;
  /** Posición (empieza en 0): decide el espejado del fondo y el cielo de estrellitas. */
  index: number;
  total: number;
};

/**
 * Una pantalla por sucursal, con el look de las historias: tarjeta roja con el gato
 * asomando, mapa con marco negro y acciones dentro de la tarjeta.
 */
export function BranchScene({ branch, index, total }: BranchSceneProps) {
  const [isMapOpen, setIsMapOpen] = useState(false);

  useEffect(() => {
    if (!isMapOpen) return;

    const closeOnScroll = () => setIsMapOpen(false);
    window.addEventListener("scroll", closeOnScroll, { passive: true });

    return () => window.removeEventListener("scroll", closeOnScroll);
  }, [isMapOpen]);

  return (
    <section
      id={branch.slug}
      aria-label={`Sucursal ${branch.name}`}
      className="screen-section branch-screen"
    >
      {/* `isolate` encierra el fondo (z negativo) dentro de este bloque. */}
      <div className="relative isolate flex min-h-full items-center justify-center px-4 pb-5 pt-11 short:pb-3 short:pt-12 sm:px-8 sm:pb-8 sm:pt-16">
        <Swirl flip={index % 2 === 1} />
        <Sparkles variant={(index % 3) as 0 | 1 | 2} />

        <Reveal className="relative w-full max-w-md pt-10 short:pt-8 md:max-w-4xl desk:max-w-6xl">
          {/* El gato queda a caballo del borde superior de la tarjeta. */}
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
            <LogoBadge className="size-20 short:size-16 md:size-24" />
          </div>

          <article
            className={`relative rounded-[2.5rem] bg-fuego px-5 pb-10 pt-12 shadow-[8px_8px_0_0_var(--color-ink)] short:pb-9 short:pt-10 sm:px-8 md:px-12 md:pb-12 md:pt-16 desk:grid desk:min-h-[26rem] desk:grid-cols-[1.2fr_1fr] desk:items-center desk:gap-12 desk:px-16 ${
              isMapOpen
                ? "md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-10"
                : ""
            }`}
          >
            <div className="text-center md:text-left">
              <p className="short:hidden inline-block rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Sucursal {index + 1} de {total}
              </p>
              <SectionTitle className="title-sticker-light mt-3 short:mt-0 short:text-4xl desk:mt-6 desk:!text-7xl">
                {branch.name}
              </SectionTitle>

              <p className="mt-3 flex items-center justify-center gap-2 text-lg font-bold md:justify-start desk:mt-8 desk:text-3xl">
                <PinIcon className="h-6 w-5 shrink-0 text-sol" />
                {branch.address}
              </p>
              {branch.locality && (
                <p className="text-sm font-medium">{branch.locality}</p>
              )}

              <ul
                className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start"
                aria-label="Servicios"
              >
                {branch.services.map((service) => (
                  <li
                    key={service}
                    className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white"
                  >
                    {service}
                  </li>
                ))}
              </ul>
            </div>

            {/* Marco negro redondeado, como el mapa de la historia. */}
            <div className={`relative mt-5 md:mt-0 ${isMapOpen ? "" : "desk:hidden"}`}>
              <BranchMap
                branchName={branch.name}
                mapQuery={branch.mapQuery}
                mapsUrl={branch.mapsUrl}
                isOpen={isMapOpen}
              />
            </div>
            <BranchActions
              branch={branch}
              isMapOpen={isMapOpen}
              onOpenMap={() => setIsMapOpen(true)}
            />
          </article>
        </Reveal>
      </div>
    </section>
  );
}
