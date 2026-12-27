import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { sushiLibre } from "@/data/promos";
import { formatPrice } from "@/lib/formatPrice";
import { ReserveButton } from "./ReserveButton";

// Rolls que acompañan a la tabla: posición, tamaño y demora del flotado, repartidos sin simetría.
const floatingRolls = [
  { src: "/rolls/roll-4.webp", className: "left-[-5%] top-[8%] w-[31%]" },
  { src: "/rolls/roll-2.webp", className: "right-[-7%] top-[34%] w-[23%] [animation-delay:-1.5s]" },
  { src: "/rolls/roll-1.webp", className: "bottom-[19%] left-[3%] w-[24%] [animation-delay:-2.4s]" },
  { src: "/rolls/hotroll-1.webp", className: "bottom-[-2%] right-[6%] w-[38%] [animation-delay:-0.7s]" },
];

/**
 * Primer apartado de la carta, con el mismo estilo que las demás pantallas de productos:
 * sello de categoría, fondo con luz, ola al pie y precio en Lilita.
 */
export function SushiLibre() {
  return (
    <section
      id="sushi-libre"
      aria-labelledby="sushi-libre-title"
      style={bottomWaveMaskStyle}
      className={`screen-section paper-bg relative isolate ${bottomWaveSize}`}
    >
      <StageBackdrop tone="light" />
      <Reveal className="relative z-10 mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-5 py-10 text-center short:py-6 desk:grid desk:max-w-6xl desk:grid-cols-[1fr_1.1fr] desk:content-center desk:items-center desk:gap-x-16">
          <div className="mb-8 flex flex-col items-center short:mb-4 desk:mb-0 desk:col-start-1 desk:row-start-1 desk:self-end">
            <SectionLabel id="sushi-libre-title">Sushi libre</SectionLabel>
          </div>

          {/* Dos tablas en abanico sobre un sol rojo, con rolls flotando alrededor. */}
          <div
            aria-hidden="true"
            className="relative my-4 aspect-square w-[min(100%,38svh)] shrink-0 short:my-2 short:w-[min(100%,32svh)] desk:col-start-2 desk:row-span-2 desk:row-start-1 desk:my-0 desk:w-[min(100%,66svh)] desk:justify-self-center"
          >
            <span className="absolute -inset-[4%] rounded-full bg-sol" />
            <div className="absolute bottom-[5%] left-[59%] aspect-[63/100] h-[66%] origin-bottom -translate-x-1/2 rotate-[16deg]">
              <Image
                src="/tables/tabla-30piezas.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 460px, 40vw"
                quality={90}
                className="scale-[1.26] object-cover"
              />
            </div>
            <div className="absolute bottom-[3%] left-1/2 aspect-[63/100] h-[88%] origin-bottom -translate-x-1/2 rotate-[-8deg]">
              <Image
                src="/tables/tabla-45piezas.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 700px, 60vw"
                quality={90}
                className="scale-[1.26] object-cover"
              />
            </div>
            {floatingRolls.map((roll) => (
              <div key={roll.src} className={`bob absolute aspect-square ${roll.className}`}>
                <Image
                  src={roll.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 260px, 36vw"
                  quality={90}
                  className="scale-[1.4] object-contain"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center desk:col-start-1 desk:row-start-2 desk:mt-8 desk:self-start">
            <p className="menu-product-price text-4xl tabular-nums desk:text-5xl desklow:text-4xl">
              {formatPrice(sushiLibre.pricePerPerson)}
            </p>
            <p className="section-subtitle mt-1 text-ink short:mt-0 desk:mt-2 desk:text-lg">
              {sushiLibre.paymentNote}
            </p>
            <ReserveButton className="mt-4 short:mt-3 desk:mt-6" />
          </div>
      </Reveal>
    </section>
  );
}
