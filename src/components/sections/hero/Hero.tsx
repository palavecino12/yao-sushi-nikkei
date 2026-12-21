import Image from "next/image";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { Landscape } from "@/components/ui/Landscape";
import { Wave } from "@/components/ui/Wave";

export function Hero() {
  return (
    <section className="relative isolate flex h-[calc(100dvh-4rem)] flex-col overflow-hidden">
      <Wave className="relative z-10 text-bordo" />

      {/* Fondo: paisaje gigante anclado al pie, saliéndose por los costados. */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <Cloud
          variant={2}
          className="hero-cloud bottom-[24dvh] left-[-2rem] w-36 sm:left-[4vw] sm:w-56"
        />
        <Cloud
          variant={3}
          className="hero-cloud bottom-[14dvh] right-[-3rem] w-44 sm:right-[4vw] sm:w-64"
        />
        <div className="absolute bottom-0 left-1/2 w-[170vw] max-w-none -translate-x-1/2 sm:w-[145vw] lg:w-[110vw]">
          <Landscape eager className="opacity-75" />
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-[26dvh] text-center sm:pb-[32dvh]">
        <Image
          src="/images/brand/logo-vtracer-color.svg"
          alt="Logo de YAO: un gato con vincha de sushiman sobre un sol rojo"
          width={640}
          height={500}
          preload
          className="hero-sun w-48 sm:w-56"
        />
        <h1 className="hero-title -mt-2 font-display">
          <span className="title-sticker block text-[7rem] sm:text-[9rem]">YAO</span>
          <span className="title-sticker relative block text-5xl sm:text-6xl">Sushi Nikkei</span>
        </h1>
        {/* Indicación sutil: abajo sigue la carta. Lleva a la primera sección del menú. */}
        <a
          href="#tablas"
          className="mt-6 flex flex-col items-center text-sm font-bold text-bordo"
        >
          Deslizá y mirá el menú
          <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
        </a>
      </div>
    </section>
  );
}
