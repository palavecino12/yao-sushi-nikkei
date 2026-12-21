import Image from "next/image";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { pokeBase, pokeIngredients } from "@/data/poke";
import { PokeOrbit } from "./PokeOrbit";

export function Poke() {
  return (
    <section
      id="poke"
      className="relative h-[calc(100dvh-4rem)] overflow-hidden bg-bordo"
    >
      {/* La base queda anclada al borde izquierdo: se ve solo la mitad. */}
      <Image
        src={pokeBase.image}
        alt={pokeBase.name}
        width={1024}
        height={1024}
        sizes="(min-width: 1024px) 520px, 74vw"
        className="pointer-events-none absolute left-0 top-1/2 z-0 w-[min(74vw,46svh)] -translate-x-1/2 -translate-y-1/2 scale-[1.2] [filter:drop-shadow(0_10px_6px_rgba(18,13,12,0.45))_drop-shadow(0_28px_24px_rgba(18,13,12,0.35))]"
      />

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
