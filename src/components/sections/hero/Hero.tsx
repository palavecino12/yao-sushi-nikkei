import Image from "next/image";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { Landscape } from "@/components/ui/Landscape";
import { Wave } from "@/components/ui/Wave";

export function Hero() {
  return (
    <section className="relative isolate flex h-[calc(100dvh-4rem)] flex-col overflow-hidden">
      <Wave className="relative z-10 text-bordo" />

      {/* Fondo: paisaje anclado al pie y nubes que cruzan la pantalla (`.hero-clouds` mide el ancho). */}
      <div className="hero-clouds pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <Cloud variant={2} className="hero-cloud hero-cloud-a bottom-[24dvh] w-36 sm:w-56" />
        <Cloud variant={3} className="hero-cloud hero-cloud-b bottom-[14dvh] w-44 sm:w-64" />
        {/* En celular: la torre se asoma cortada a la izquierda y los caballos a la derecha, como en la carta. */}
        <div className="absolute bottom-[-10vw] left-[-22vw] w-[143vw] max-w-none sm:bottom-0 sm:left-1/2 sm:w-[145vw] sm:-translate-x-1/2 lg:w-[110vw]">
          <Landscape eager sizes="(min-width: 1024px) 1100px, 143vw" />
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
