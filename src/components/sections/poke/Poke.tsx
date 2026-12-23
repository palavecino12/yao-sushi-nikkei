import { SectionLabel } from "@/components/ui/SectionLabel";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { pokeBase, pokeIngredients } from "@/data/poke";
import { PokeBowl } from "./PokeBowl";

export function Poke() {
  return (
    // La máscara ondulada recorta toda la sección (fondo incluido): el papel
    // con su luz y su piso se corta con la curva y abajo aparece el siguiente fondo.
    <section
      id="poke"
      style={bottomWaveMaskStyle}
      className={`relative isolate flex h-[calc(100dvh-4rem)] flex-col items-center overflow-hidden px-4 pt-10 text-center short:pt-8 sm:pt-14 desk:grid desk:grid-cols-[minmax(0,26rem)_minmax(0,40rem)] desk:grid-rows-[1fr_auto_auto_auto_1fr] desk:justify-center desk:justify-items-start desk:gap-x-16 desk:px-8 desk:pb-10 desk:pt-10 desk:text-left desklow:pb-20 ${bottomWaveSize}`}
    >
      <StageBackdrop tone="light" />

      <SectionLabel className="relative z-10 desk:col-start-1 desk:row-start-2">Yao Poke</SectionLabel>
      <p className="section-subtitle relative z-10 mt-5 text-ink short:mt-3 desk:col-start-1 desk:row-start-3 desk:mt-6 desk:text-lg">
        Todos los poke incluyen{" "}
        <span className="font-display text-[1.1em] leading-none text-bordo">
          base de arroz
        </span>
        . Tocá un ingrediente para conocerlo.
      </p>

      <PokeBowl base={pokeBase} ingredients={pokeIngredients} />
    </section>
  );
}
