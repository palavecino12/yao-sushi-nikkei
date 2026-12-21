import { Reveal } from "@/components/motion/Reveal";
import { ChevronDownIcon, PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Sparkles } from "@/components/ui/Sparkles";
import { Wave } from "@/components/ui/Wave";
import { branches } from "@/data/branches";

/**
 * Primera pantalla: la historia "¿Dónde encontrarnos?". La barra negra con las tres
 * direcciones funciona como índice: cada columna lleva a la pantalla de su sucursal
 * (el `id` de cada <section> es el `slug` de `data/branches.ts`).
 */
export function BranchesIntro() {
  return (
    <section
      id="sucursales"
      aria-label="Dónde encontrarnos"
      className="screen-section"
    >
      <div className="relative isolate flex min-h-full flex-col bg-vino">
        <Wave className="relative z-20 shrink-0 text-bordo" />
        <Sparkles variant={1} />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-2 text-center">
          <Reveal className="flex w-full max-w-3xl flex-col items-center">
            <LogoBadge className="bob size-24 sm:size-28" />

            <h1 className="mt-5 font-display">
              <span className="title-sticker title-sticker-ink relative inline-block text-[clamp(2.6rem,12vw,5.5rem)]">
                ¿Dónde
                <PinIcon className="bob absolute -right-[1.15em] -top-[0.35em] h-[1.1em] w-[0.95em] text-sol" />
              </span>
              <span className="title-sticker title-sticker-sol block text-[clamp(2.2rem,10.5vw,5rem)]">
                encontrarnos?
              </span>
            </h1>

            <p className="mt-5 max-w-sm text-base text-white sm:text-lg">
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
