import { Reveal } from "@/components/motion/Reveal";
import { PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Sparkles } from "@/components/ui/Sparkles";
import { Swirl } from "@/components/ui/Swirl";
import type { Branch } from "@/data/branches";
import { BranchActions } from "./BranchActions";

type BranchSceneProps = {
  branch: Branch;
  /** Posición (empieza en 0): decide el espejado del fondo y el cielo de estrellitas. */
  index: number;
  total: number;
};

/**
 * Una pantalla por sucursal, con el look de las historias: tarjeta roja con el gato
 * asomando, mapa con marco negro y la pastilla de acción a caballo del borde.
 */
export function BranchScene({ branch, index, total }: BranchSceneProps) {
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    branch.mapQuery,
  )}&output=embed`;

  return (
    <section
      id={branch.slug}
      aria-label={`Sucursal ${branch.name}`}
      className="screen-section"
    >
      {/* `isolate` encierra el fondo (z negativo) dentro de este bloque. */}
      <div className="relative isolate flex min-h-full items-center justify-center px-4 pb-5 pt-11 short:pb-3 short:pt-12 sm:px-8 sm:pb-8 sm:pt-16">
        <Swirl flip={index % 2 === 1} />
        <Sparkles variant={(index % 3) as 0 | 1 | 2} />

        <Reveal className="relative w-full max-w-md pt-10 short:pt-8 md:max-w-4xl">
          {/* El gato queda a caballo del borde superior de la tarjeta. */}
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
            <LogoBadge className="size-20 short:size-16 md:size-24" />
          </div>

          <article className="relative rounded-[2.5rem] bg-fuego px-5 pb-10 pt-12 shadow-[8px_8px_0_0_var(--color-ink)] short:pb-9 short:pt-10 sm:px-8 md:grid md:grid-cols-[1fr_1.15fr] md:items-center md:gap-10 md:px-12 md:pb-12 md:pt-16">
            <div className="text-center md:text-left">
              <p className="short:hidden inline-block rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                Sucursal {index + 1} de {total}
              </p>
              <h2 className="title-sticker title-sticker-light mt-3 text-[clamp(2.4rem,11vw,3.75rem)] short:mt-0">
                {branch.name}
              </h2>

              <p className="mt-3 flex items-center justify-center gap-2 text-lg font-bold md:justify-start">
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
            <div className="relative mt-5 md:mt-0">
              <div className="overflow-hidden rounded-[1.75rem] border-4 border-ink bg-blush shadow-[5px_5px_0_0_var(--color-ink)]">
                <iframe
                  title={`Mapa de la sucursal ${branch.name}`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[clamp(9rem,25dvh,22rem)] w-full border-0 short:h-[clamp(7rem,20dvh,22rem)] md:h-[clamp(14rem,42dvh,26rem)]"
                />
              </div>
              {branch.note && (
                <span className="absolute -right-2 -top-3 rotate-6 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-bold text-sol shadow-[2px_2px_0_0_var(--color-ink)]">
                  {branch.note}
                </span>
              )}
            </div>
          </article>

          <BranchActions branch={branch} />
        </Reveal>
      </div>
    </section>
  );
}
