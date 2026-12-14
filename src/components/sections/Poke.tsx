import Image from "next/image";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { pokeBase, pokeIngredients } from "@/data/poke";

export function Poke() {
  return (
    <section id="poke" className="overflow-hidden bg-blush px-4 py-16">
      <SectionTitle className="text-center">Yao Poke</SectionTitle>
      <p className="mt-6 text-center font-display text-2xl text-bordo">
        Todas incluyen base de arroz
      </p>

      {/* Celular: grilla. Desde `md`: ingredientes en ronda alrededor del arroz. */}
      <ul className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 md:relative md:block md:aspect-square">
        <li className="col-span-2 mx-auto w-3/5 md:absolute md:left-1/2 md:top-1/2 md:w-[36%] md:-translate-x-1/2 md:-translate-y-1/2">
          <Ingredient {...pokeBase} />
        </li>
        {pokeIngredients.map((ingredient, index) => (
          <li
            key={ingredient.name}
            className="md:absolute md:left-(--x) md:top-(--y) md:w-[28%] md:-translate-x-1/2 md:-translate-y-1/2"
            style={ringPosition(index, pokeIngredients.length)}
          >
            <Ingredient {...ingredient} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Reparte los ingredientes en un círculo, empezando desde arriba. */
function ringPosition(index: number, total: number) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  // Redondeamos para que el HTML del servidor sea corto y estable.
  return {
    "--x": `${(50 + 37 * Math.cos(angle)).toFixed(2)}%`,
    "--y": `${(50 + 37 * Math.sin(angle)).toFixed(2)}%`,
  } as React.CSSProperties;
}

function Ingredient({ name, image }: { name: string; image: string }) {
  return (
    <figure className="text-center">
      <Image src={image} alt="" width={1024} height={1024} sizes="(min-width: 768px) 350px, 70vw" className="scale-125" />
      <figcaption className="-mt-4 font-display text-2xl text-bordo">{name}</figcaption>
    </figure>
  );
}
