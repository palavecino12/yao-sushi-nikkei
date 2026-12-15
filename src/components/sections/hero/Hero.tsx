import Image from "next/image";
import Link from "next/link";
import { Cloud } from "@/components/ui/Cloud";
import { Landscape } from "@/components/ui/Landscape";
import { Wave } from "@/components/ui/Wave";

export function Hero() {
  return (
    <section className="relative isolate flex h-[calc(100svh-4rem)] flex-col overflow-hidden">
      <Wave className="text-bordo" />

      <Cloud variant={2} className="left-[-3rem] top-24 w-36 sm:left-[4%] sm:w-56" />
      <Cloud variant={3} className="right-[-4rem] top-[38%] w-44 sm:right-[3%] sm:w-64" />

      <div className="relative z-10 flex flex-col items-center px-4 text-center">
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
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/#tablas" className="button-solid">Ver las tablas</Link>
          <Link href="/#contacto" className="button-outline">Hacer un pedido</Link>
        </div>
      </div>

      <Image
        src="/rolls/roll-3.png"
        alt=""
        width={1024}
        height={1024}
        sizes="(min-width: 1024px) 380px, 1px"
        preload
        className="hero-roll absolute left-[-2rem] top-[28%] z-10 hidden w-80 lg:block xl:left-[4%] xl:w-96"
      />
      <Image
        src="/rolls/hotroll-2.png"
        alt=""
        width={1024}
        height={1024}
        sizes="(min-width: 1024px) 340px, 1px"
        preload
        className="hero-roll absolute right-[-1rem] top-[54%] z-10 hidden w-72 lg:block xl:right-[6%] xl:w-80"
      />

      <Landscape eager className="mx-auto mt-auto max-w-2xl pt-4 opacity-75" />
    </section>
  );
}
