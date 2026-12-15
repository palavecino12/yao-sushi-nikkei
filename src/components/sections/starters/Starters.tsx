import { SectionTitle } from "@/components/ui/SectionTitle";
import { Wave } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { StartersTurntable } from "./StartersTurntable";

export function Starters() {
  return (
    <section id="entradas" className="flex h-[calc(100svh-4rem)] flex-col overflow-hidden">
      <Wave className="shrink-0 rotate-180 text-bordo" />
      <div className="screen-scroll min-h-0 flex-1 bg-bordo text-white">
        <div className="relative flex min-h-full w-full flex-col">
          <header className="pointer-events-none relative z-30 shrink-0 px-4 pb-2 pt-4 text-center lg:absolute lg:inset-x-0 lg:top-5">
            <SectionTitle className="title-sticker-light text-center">Entradas</SectionTitle>
            <p className="mt-3 text-sm sm:text-base">Entradas y platos calientes</p>
          </header>

          <StartersTurntable starters={starters} />
        </div>
      </div>
      <Wave className="shrink-0 text-bordo" />
    </section>
  );
}
