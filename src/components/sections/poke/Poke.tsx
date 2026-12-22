import { SectionTitle } from "@/components/ui/SectionTitle";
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
      className={`relative isolate flex h-[calc(100dvh-4rem)] flex-col items-center overflow-hidden px-4 pt-10 text-center short:pt-8 sm:pt-14 ${bottomWaveSize}`}
    >
      <StageBackdrop tone="light" />

      <SectionTitle>Yao Poke</SectionTitle>
      <p className="section-subtitle relative z-10 mt-3 text-ink short:mt-2">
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
