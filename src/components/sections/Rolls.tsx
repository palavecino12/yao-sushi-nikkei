import Image from "next/image";
import { Cloud } from "@/components/ui/Cloud";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { extraSauces, hotRolls, rolls } from "@/data/rolls";

// Fotos de ambiente: todavía no sabemos qué roll del menú muestra cada una.
const showcasePhotos = [1, 2, 3, 4, 5].map((n) => `/rolls/roll-${n}.png`);

export function Rolls() {
  return (
    <section id="rolls" className="relative overflow-hidden py-16">
      <Cloud variant={1} className="right-[-2rem] top-6 w-40 opacity-40 sm:w-64" />

      <div className="relative mx-auto max-w-6xl px-4">
        <SectionTitle className="text-center">Rolls</SectionTitle>

        <ul className="mt-8 flex justify-center">
          {showcasePhotos.map((src, index) => (
            <li key={src} className={`-mx-3 w-1/4 max-w-60 sm:w-1/5 ${index % 2 ? "translate-y-5" : ""} ${index === 4 ? "max-sm:hidden" : ""}`}>
              <Image src={src} alt="" width={1024} height={1024} sizes="(min-width: 640px) 300px, 33vw" className="scale-125" />
            </li>
          ))}
        </ul>

        <ul className="mt-12 gap-x-12 md:columns-2">
          {rolls.map((roll) => (
            <li key={roll.name} className="mb-6 break-inside-avoid">
              <h3 className="text-xl font-bold uppercase">{roll.name}</h3>
              <p className="text-sm sm:text-base">{roll.description}</p>
            </li>
          ))}
        </ul>

        <h3 className="title-sticker mt-16 text-center text-5xl sm:text-7xl">Hot Rolls</h3>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2">
          {hotRolls.map((roll) => (
            <li key={roll.name} className="text-center">
              <Image src={roll.image} alt={roll.name} width={1024} height={1024} sizes="(min-width: 640px) 360px, 90vw" className="mx-auto w-full max-w-90" />
              <h4 className="text-2xl font-bold uppercase">{roll.name}</h4>
              <p className="mx-auto max-w-72">{roll.description}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 text-center">
          <h3 className="font-display text-4xl text-bordo">Salsas adicionales</h3>
          <ul className="mt-4 flex flex-wrap justify-center gap-3">
            {extraSauces.map((sauce) => (
              <li key={sauce} className="rounded-full border-2 border-bordo bg-white px-5 py-2 font-bold">
                {sauce}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
