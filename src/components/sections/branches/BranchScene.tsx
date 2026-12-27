"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/motion/Reveal";
import { PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Sparkles } from "@/components/ui/Sparkles";
import { Swirl } from "@/components/ui/Swirl";
import type { Branch } from "@/data/branches";
import { BranchActions } from "./BranchActions";
import { BranchMap } from "./BranchMap";
import { onPageScroll } from "@/lib/onPageScroll";

type BranchSceneProps = {
  branch: Branch;
  /** Posición (empieza en 0): decide el espejado del fondo y el cielo de estrellitas. */
  index: number;
  total: number;
  isReserving: boolean;
};

/**
 * Una pantalla por sucursal, con el look de las historias: tarjeta roja con el gato
 * asomando, mapa con marco negro y acciones dentro de la tarjeta.
 */
export function BranchScene({ branch, index, total, isReserving }: BranchSceneProps) {
  const [isMapOpen, setIsMapOpen] = useState(false);
  // Se mantiene mientras termina la animación de cierre para que el grid no salte.
  const [isMapLayoutOpen, setIsMapLayoutOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const openMap = () => {
    setIsMapLayoutOpen(true);
    setIsMapOpen(true);
  };

  useEffect(() => {
    if (!isMapOpen) return;

    const closeOnScroll = () => setIsMapOpen(false);
    return onPageScroll(closeOnScroll);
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
            className={`relative rounded-[2.5rem] bg-fuego px-5 pb-10 pt-12 shadow-[8px_8px_0_0_var(--color-ink)] short:pb-9 short:pt-10 sm:px-8 md:px-12 md:pb-12 md:pt-16 desk:min-h-[26rem] desk:px-16 ${
              isMapLayoutOpen
                ? "md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-10"
                : "desk:grid desk:grid-cols-[1.2fr_1fr] desk:items-center desk:gap-12"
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
            <AnimatePresence
              initial={false}
              onExitComplete={() => setIsMapLayoutOpen(false)}
            >
              {isMapOpen && (
                <motion.div
                  key="branch-map"
                  id={`map-${branch.slug}`}
                  className="relative overflow-hidden md:col-start-2"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.34,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                >
                  <motion.div
                    className="pr-1.5 pb-1.5 pt-5 md:pt-0"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 14, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 10, scale: 0.98 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.3,
                      ease: [0.2, 0.8, 0.2, 1],
                    }}
                  >
                    <BranchMap
                      branchName={branch.name}
                      mapQuery={branch.mapQuery}
                      mapsUrl={branch.mapsUrl}
                    />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            <BranchActions
              branch={branch}
              isReserving={isReserving}
              isMapLayoutOpen={isMapLayoutOpen}
              onOpenMap={openMap}
            />
          </article>
        </Reveal>
      </div>
    </section>
  );
}
