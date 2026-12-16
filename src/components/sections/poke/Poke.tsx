import Image from "next/image";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { pokeBase, pokeIngredients } from "@/data/poke";
import { PokeOrbit } from "./PokeOrbit";

export function Poke() {
  return (
    <section
      id="poke"
      className="relative h-[calc(100dvh-4rem)] overflow-hidden bg-blush"
    >
      {/* La base queda anclada al borde izquierdo: se ve solo la mitad. */}
      <Image
        src={pokeBase.image}
        alt={pokeBase.name}
        width={1024}
        height={1024}
        sizes="(min-width: 1024px) 480px, 62vw"
        className="pointer-events-none absolute left-0 top-1/2 z-0 w-[min(62vw,38svh)] -translate-x-1/2 -translate-y-1/2 scale-[1.15] drop-shadow-[0_22px_18px_rgba(18,13,12,0.24)]"
      />

      <div className="pointer-events-none absolute inset-x-0 top-6 z-30 flex justify-center px-4 text-center">
        <SectionTitle>Yao Poke</SectionTitle>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-4 z-30 max-w-[45vw] text-left">
        <p className="title-sticker text-2xl sm:text-3xl">{pokeBase.name}</p>
        <p className="mt-1 text-xs sm:text-sm">Todos los pokes la incluyen</p>
      </div>

      <PokeOrbit ingredients={pokeIngredients} />
    </section>
  );
}
