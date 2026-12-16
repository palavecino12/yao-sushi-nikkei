import { Cloud } from "@/components/ui/Cloud";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { extraSauces, hotRolls, rolls } from "@/data/rolls";
import { HotRollsShowcase } from "./HotRollsShowcase";
import { RollsCarousel } from "./RollsCarousel";

export function Rolls() {
  return (
    <section id="rolls" className="screen-section relative py-16">
      <Cloud variant={1} className="right-[-2rem] top-6 w-40 opacity-40 sm:w-64" />

      <div className="relative mx-auto max-w-6xl px-4">
        <SectionTitle className="text-center">Rolls</SectionTitle>
      </div>

      {/* Full-bleed: el carrusel ocupa todo el ancho de la pantalla. */}
      <div className="relative mt-2">
        <RollsCarousel rolls={rolls} />
      </div>

      <div className="relative mx-auto max-w-6xl px-4">
        <h3 className="title-sticker mt-16 text-center text-5xl sm:text-7xl">Hot Rolls</h3>
        <HotRollsShowcase hotRolls={hotRolls} />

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
