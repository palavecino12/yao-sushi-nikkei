import Image from "next/image";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { LandscapeBackdrop } from "@/components/ui/LandscapeBackdrop";

export function Hero() {
  return (
    <section className="relative isolate flex h-[calc(100dvh-4rem)] flex-col overflow-hidden pt-6 sm:pt-10">

      {/* Fondo compartido con la carta: paisaje al pie y nubes propias del inicio. */}
      <LandscapeBackdrop eager>
        <Cloud
          variant={2}
          className="hero-cloud bottom-[24dvh] left-[-2rem] w-36 opacity-60 sm:left-[4vw] sm:w-56"
        />
        <Cloud
          variant={3}
          className="hero-cloud bottom-[14dvh] right-[-3rem] w-44 opacity-60 sm:right-[4vw] sm:w-64"
        />
      </LandscapeBackdrop>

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
          href="#menu"
          className="mt-6 flex flex-col items-center text-sm font-bold text-bordo"
        >
          Deslizá y mirá el menú
          <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
        </a>
      </div>
    </section>
  );
}
