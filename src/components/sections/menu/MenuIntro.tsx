import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { PromosMenuButton } from "@/components/promos/PromosMenuButton";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon, CutleryIcon } from "@/components/ui/Icons";
import { LandscapeBackdrop } from "@/components/ui/LandscapeBackdrop";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { menuSections } from "@/data/navigation";

// Los apartados del índice salen de `data/navigation.ts`: la misma lista que usa el header.
const indexItems = menuSections.filter((section) => section.inIndex);

// "Promos diarias" no es un apartado (abre una cartita), pero va en el índice junto al resto.
const tiles = [
  indexItems[0],
  { id: "promos", label: "Promos diarias", image: "/Daily Promotion/promo-diaria.webp" },
  ...indexItems.slice(1),
];

/**
 * Portada de la carta, hermana de `BranchesIntro` pero con el estilo del menú impreso:
 * papel, título sticker bordó y paisaje. La barra bordó funciona como índice: cada
 * columna lleva al apartado con ese `id`. Es una sola <section> porque tiene que ser
 * hija directa de `<main className="menu-snap">` para que el scroll-snap la tome.
 */
export function MenuIntro() {
  return (
    <section id="menu" aria-label="Nuestro menú" className="screen-section">
      <div className="relative isolate flex min-h-full flex-col pt-6 sm:pt-10">
        {/* Fondo: nubes que se mecen y el paisaje asomando al pie, como en la carta. */}
        <LandscapeBackdrop className="desk:opacity-50">
          <Cloud
            variant={1}
            className="hero-cloud right-[-2.5rem] top-6 w-32 opacity-50 sm:right-[6vw] sm:w-52"
          />
          <Cloud
            variant={2}
            className="hero-cloud bottom-[16dvh] left-[-2rem] w-28 opacity-60 sm:left-[5vw] sm:w-44"
          />
        </LandscapeBackdrop>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-2 text-center desk:pb-28 desklow:pb-24">
          <Reveal className="flex w-full max-w-3xl flex-col items-center desk:max-w-6xl">
            <LogoBadge className="bob size-24 sm:size-28 desk:!hidden" showRing={false} />

            {/* h2: el h1 de la página es el del Hero. */}
            <h2 className="mt-5 font-display desk:mt-0 desk:flex desk:items-baseline desk:gap-8">
              <span className="title-sticker relative inline-block text-[clamp(2.7rem,12.5vw,5rem)] desk:text-[min(7vw,6.5rem)]">
                Nuestro
              </span>
              <span className="title-sticker relative block text-[clamp(5rem,25.5vw,9.5rem)] desk:text-[min(7vw,6.5rem)]">
                MENÚ
                <CutleryIcon className="bob absolute -right-[0.55em] top-[0.05em] size-[0.5em] text-sol [animation-delay:-1.2s]" />
              </span>
            </h2>

            <p className="section-subtitle mt-4 text-ink desk:max-w-none desk:text-lg">
              Tocá una categoría y bajamos directo.
            </p>

            {/* Escritorio: el índice muestra la comida de cada apartado. */}
            <nav aria-label="Apartados del menú con fotos" className="mt-10 hidden w-full desk:block desklow:mt-5">
              <ul className="grid grid-cols-6 gap-4 xl:gap-5">
                {tiles.map((item, index) => {
                  const className = `group flex h-[min(38svh,22rem)] w-full flex-col overflow-hidden rounded-3xl border-2 border-ink bg-bordo text-white shadow-[6px_6px_0_0_var(--color-ink)] transition-transform hover:-translate-y-2 motion-reduce:transform-none ${index % 2 === 0 ? "-rotate-1" : "rotate-1"}`;
                  const content = (
                    <>
                      <span className="relative block min-h-0 w-full flex-1">
                        <span aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sol" />
                        {item.image && (
                          <Image
                            src={item.image}
                            alt=""
                            fill
                            sizes="480px"
                            quality={90}
                            className={`object-contain drop-shadow-[0_12px_10px_rgba(18,13,12,0.4)] transition-transform duration-300 ${
                              item.id === "tablas" ? "scale-[1.12] group-hover:scale-[1.2]" : item.id === "entradas" ? "scale-[1.2] group-hover:scale-[1.3]" : item.id === "promos" ? "scale-[1.02] group-hover:scale-[1.1]" : "scale-[1.08] group-hover:scale-[1.16]"
                            }`}
                          />
                        )}
                      </span>
                      <span className="relative block w-full border-t-2 border-ink bg-paper px-1 py-3 text-center font-display text-xl leading-tight text-bordo xl:text-2xl">
                        {item.label}
                      </span>
                    </>
                  );
                  return (
                    <li key={item.id}>
                      {item.id === "promos" ? (
                        <PromosMenuButton className={className}>{content}</PromosMenuButton>
                      ) : (
                        <a href={`#${item.id}`} className={className}>
                          {content}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav aria-label="Apartados del menú" className="mt-6 w-full desk:hidden short:mt-4">
              <ul className="grid auto-rows-fr grid-cols-3 gap-0.5 overflow-hidden rounded-2xl bg-white/90 text-white shadow-[4px_4px_0_0_var(--color-ink)]">
                {tiles.map((item) => {
                  const className =
                    "flex h-full min-h-14 w-full items-center justify-center bg-bordo px-1 py-3 text-center text-[0.72rem] font-bold uppercase leading-tight transition-colors hover:bg-white hover:text-bordo focus-visible:bg-white focus-visible:text-bordo short:min-h-12 short:py-2 sm:text-sm";
                  return (
                    <li key={item.id} className="flex">
                      {item.id === "promos" ? (
                        <PromosMenuButton className={className}>{item.label}</PromosMenuButton>
                      ) : (
                        <a href={`#${item.id}`} className={className}>
                          {item.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          </Reveal>
        </div>

        <a
          href="#sushi-libre"
          className="relative z-10 mx-auto mb-5 flex flex-col items-center text-sm font-bold text-bordo desk:hidden"
        >
          Deslizá
          <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
        </a>
      </div>
    </section>
  );
}
