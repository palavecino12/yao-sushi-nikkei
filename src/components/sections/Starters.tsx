import Image from "next/image";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Wave } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { formatPrice } from "@/lib/formatPrice";

export function Starters() {
  return (
    <section id="entradas">
      <Wave className="rotate-180 text-bordo" />
      <div className="bg-bordo px-4 py-10 text-white">
        <SectionTitle className="title-sticker-light text-center">Entradas</SectionTitle>
        <p className="mt-4 text-center">Entradas y platos calientes</p>

        <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-10">
          {starters.map((starter) => (
            <li key={starter.name} className="w-[calc(50%-0.75rem)] text-center lg:w-[calc(33.333%-1rem)]">
              <div className="relative aspect-square">
                <Image
                  src={starter.image}
                  alt={starter.name}
                  fill
                  sizes="(min-width: 1024px) 420px, 60vw"
                  className="object-cover"
                  style={{ objectPosition: starter.imagePosition }}
                />
              </div>
              <h3 className="mt-2 font-bold sm:text-lg">{starter.name}</h3>
              <p className="font-display text-2xl">{formatPrice(starter.price)}</p>
            </li>
          ))}
        </ul>
      </div>
      <Wave className="text-bordo" />
    </section>
  );
}
