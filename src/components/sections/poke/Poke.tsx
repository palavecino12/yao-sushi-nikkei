import Image from "next/image";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { pokeBase, pokeIngredients } from "@/data/poke";
import { PokeOrbit } from "./PokeOrbit";

export function Poke() {
  return (
    // La máscara ondulada recorta toda la sección (fondo incluido): el bordó
    // con su luz y su piso se corta con la curva y abajo aparece el papel.
    <section
      id="poke"
      style={bottomWaveMaskStyle}
      className={`relative isolate h-[calc(100dvh-4rem)] overflow-hidden bg-bordo ${bottomWaveSize}`}
    >
      <StageBackdrop tone="dark" />

      {/* La base queda anclada al borde izquierdo: se ve solo la mitad. */}
      <div className="pointer-events-none absolute left-0 top-1/2 z-0 w-[min(74vw,46svh)] -translate-x-1/2 -translate-y-1/2 scale-[1.5]">
        {/* Halo cálido y sombra de piso: despegan la base del fondo. */}
        <div
          aria-hidden
          className="absolute inset-[4%] rounded-full bg-[radial-gradient(circle,rgba(244,223,224,0.26)_0%,rgba(244,223,224,0.07)_45%,rgba(244,223,224,0)_68%)]"
        />
        <div
          aria-hidden
          className="absolute bottom-[10%] left-1/2 h-[9%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[#3a0002]/70 blur-md"
        />
        <Image
          src={pokeBase.image}
          alt={pokeBase.name}
          width={1024}
          height={1024}
          sizes="(min-width: 1024px) 520px, 74vw"
          className="relative h-auto w-full [filter:contrast(1.06)_saturate(1.08)_drop-shadow(2px_12px_8px_rgba(40,0,2,0.55))_drop-shadow(0_26px_22px_rgba(24,2,4,0.42))]"
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-12 z-30 flex flex-col items-center justify-center px-4 text-center sm:top-16">
        <SectionTitle className="title-sticker-light drop-shadow-[0_4px_0_rgba(18,13,12,1)]">
          Yao Poke
        </SectionTitle>
        <p className="mt-2 max-w-xs text-xs text-white drop-shadow-[0_2px_1px_rgba(18,13,12,0.45)] sm:text-sm">
          Todos los poke incluyen{" "}
          <span className="font-display text-base leading-none text-blush sm:text-lg">
            base de arroz
          </span>
        </p>
      </div>

      <PokeOrbit ingredients={pokeIngredients} />
    </section>
  );
}
