import Image from "next/image";
import Link from "next/link";
import { Cloud } from "@/components/ui/Cloud";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { LandscapeBackdrop } from "@/components/ui/LandscapeBackdrop";
import { SushiNikkeiWordmark, YaoWordmark } from "@/components/ui/Wordmark";

export function Hero() {
  return (
    <section className="relative isolate flex h-[calc(100dvh-4rem)] flex-col overflow-hidden pt-6 sm:pt-10">

      {/* Fondo compartido con la carta: paisaje al pie y nubes propias del inicio. */}
      <LandscapeBackdrop eager className="desk:opacity-45">
        <Cloud
          variant={2}
          className="hero-cloud bottom-[24dvh] left-[-2rem] w-36 opacity-60 sm:left-[4vw] sm:w-56 desk:bottom-auto desk:left-[42vw] desk:top-8 desk:w-40"
        />
        <Cloud
          variant={3}
          className="hero-cloud bottom-[14dvh] right-[-3rem] w-44 opacity-60 sm:right-[4vw] sm:w-64"
        />
      </LandscapeBackdrop>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-[26dvh] text-center sm:pb-[32dvh] desk:mx-auto desk:grid desk:w-full desk:max-w-[84rem] desk:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] desk:items-center desk:gap-10 desk:px-8 desk:pb-16 desklow:pb-8">
        <div className="flex flex-col items-center desk:items-start desk:text-left">
        <Image
          src="/images/brand/logo-vtracer-color.svg"
          alt="Logo de YAO: un gato con vincha de sushiman sobre un sol rojo"
          width={640}
          height={500}
          preload
          className="hero-sun w-48 sm:w-56 desk:-ml-4 desk:w-44 desklow:!w-28"
        />
        <h1 className="hero-title mt-1 flex flex-col items-center gap-1 desk:items-start">
          <span className="sr-only">YAO Sushi Nikkei</span>
          <YaoWordmark outline={80} className="w-60 text-white stroke-bordo sm:w-80 desk:w-[min(32vw,28rem,44svh)]" />
          <SushiNikkeiWordmark outline={36} className="w-68 text-white stroke-bordo sm:w-88 desk:w-[min(35vw,31rem,49svh)]" />
        </h1>
        {/* Bajada con la letra de la marca, chica y entre dos trazos para no competir con el nombre. */}
        <p className="mt-4 flex items-center gap-3 font-display text-base uppercase leading-tight tracking-[0.12em] text-bordo before:h-[3px] before:w-6 before:rounded-full before:bg-sol after:h-[3px] after:w-6 after:rounded-full after:bg-sol sm:text-lg desk:mt-6 desk:text-2xl desk:before:hidden desklow:mt-3 desklow:text-lg">
          <span>
            Una nueva forma <br className="desk:hidden" />
            de disfrutar sushi
          </span>
        </p>
        <div className="mt-8 hidden gap-4 desk:flex desklow:mt-4">
          <a href="#menu" className="add-button !min-h-14 !px-8 !text-2xl">Ver el menú</a>
          <Link href="/sucursales" className="sticker-button !min-h-14 !px-6 !text-2xl">Elegí tu sucursal</Link>
        </div>
        </div>

        {/* Escritorio: el sol del logo con los rolls de la casa en primer plano. */}
        <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-[min(100%,66svh)] desk:block">
          <span className="hero-sun absolute inset-[9%] rounded-full bg-sol shadow-[14px_14px_0_0_var(--color-bordo)]" />
          {[
            { src: "/rolls/roll-4.webp", className: "left-[14%] top-[10%] w-[72%]" },
            { src: "/rolls/hotroll-1.webp", className: "bottom-[0%] left-[-4%] w-[54%] -rotate-12" },
            { src: "/rolls/roll-1.webp", className: "bottom-[2%] right-[-4%] w-[52%] rotate-12" },
          ].map((roll) => (
            <div key={roll.src} className={`bob absolute aspect-square ${roll.className}`}>
              <Image src={roll.src} alt="" fill sizes="(min-width: 1024px) 520px, 1px" quality={90} className="scale-[1.2] object-contain drop-shadow-[0_18px_16px_rgba(18,13,12,0.35)]" />
            </div>
          ))}
        </div>
      </div>
      {/* Indicación sutil: abajo sigue la carta. Lleva a la primera sección del menú. */}
      <a
        href="#menu"
        className="absolute inset-x-0 bottom-6 z-10 flex flex-col items-center text-sm font-bold text-bordo sm:bottom-8 desk:bottom-3 desklow:!hidden"
      >
        Deslizá y mirá el menú
        <ChevronDownIcon className="size-6 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
