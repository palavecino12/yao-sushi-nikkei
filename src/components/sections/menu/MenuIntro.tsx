import { Reveal } from "@/components/motion/Reveal";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon, CutleryIcon } from "@/components/ui/Icons";
import { Landscape } from "@/components/ui/Landscape";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { menuSections } from "@/data/navigation";

// Los apartados del índice salen de `data/navigation.ts`: la misma lista que usa el header.
const indexItems = menuSections.filter((section) => section.inIndex);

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
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <Cloud
            variant={1}
            className="hero-cloud right-[-2.5rem] top-6 w-32 opacity-50 sm:right-[6vw] sm:w-52"
          />
          <Cloud
            variant={2}
            className="hero-cloud bottom-[16dvh] left-[-2rem] w-28 opacity-60 sm:left-[5vw] sm:w-44"
          />
          <div className="absolute bottom-[-8vw] left-[-22vw] w-[143vw] max-w-none opacity-60 sm:bottom-[-2vw] sm:left-1/2 sm:w-[110vw] sm:-translate-x-1/2 lg:w-[80vw]">
            <Landscape sizes="(min-width: 1024px) 1100px, 143vw" />
          </div>
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-2 text-center">
          <Reveal className="flex w-full max-w-3xl flex-col items-center">
            <LogoBadge className="bob size-24 sm:size-28" showRing={false} />

            {/* h2: el h1 de la página es el del Hero. */}
            <h2 className="mt-5 font-display">
              <span className="title-sticker relative inline-block text-[clamp(2.4rem,11vw,4.5rem)]">
                Nuestro
              </span>
              <span className="title-sticker relative block text-[clamp(5rem,26vw,9.5rem)]">
                MENÚ
                <CutleryIcon className="bob absolute -right-[0.55em] top-[0.05em] size-[0.5em] text-sol [animation-delay:-1.2s]" />
              </span>
            </h2>

            <p className="mt-4 max-w-sm text-base text-ink sm:text-lg">
              Entradas, rolls, tablas y poke. Tocá una categoría y bajamos directo.
            </p>

            <nav aria-label="Apartados del menú" className="mt-6 w-full">
              <ul className="grid grid-cols-4 divide-x-2 divide-white/90 overflow-hidden rounded-2xl bg-bordo text-white shadow-[4px_4px_0_0_var(--color-ink)]">
                {indexItems.map((item) => (
                  <li key={item.id} className="flex">
                    <a
                      href={`#${item.id}`}
                      className="flex min-h-14 flex-1 items-center justify-center px-1 py-3 text-center text-[0.72rem] font-bold uppercase leading-tight transition-colors hover:bg-white hover:text-bordo focus-visible:bg-white focus-visible:text-bordo sm:text-sm"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>
        </div>

        <a
          href="#entradas"
          className="relative z-10 mx-auto mb-5 flex flex-col items-center text-sm font-bold text-bordo"
        >
          Deslizá
          <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
        </a>
      </div>
    </section>
  );
}
