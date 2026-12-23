import Image from "next/image";
import Link from "next/link";
import { Cloud } from "@/components/ui/Cloud";
import { LandscapeBackdrop } from "@/components/ui/LandscapeBackdrop";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { site } from "@/data/site";

export function Contact() {
  return (
    <section id="contacto" className="screen-section text-center">
      <div className="relative isolate flex min-h-full flex-col px-4 pt-6 sm:pt-10">
        {/* Mismo paisaje al pie que el resto de la carta, con nubes propias del cierre. */}
        <LandscapeBackdrop className="desk:opacity-50">
          <Cloud
            variant={3}
            className="hero-cloud left-[-2.5rem] top-8 w-32 opacity-60 sm:left-[6vw] sm:w-52"
          />
          <Cloud
            variant={1}
            className="hero-cloud bottom-[16dvh] right-[-2.5rem] w-36 opacity-50 sm:right-[7vw] sm:w-56"
          />
        </LandscapeBackdrop>

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center py-8">
          <Image src="/images/brand/logo-vtracer-color.svg" alt="" width={640} height={500} className="mx-auto w-48" />
          <SectionTitle className="mt-4">¿Listo para pedir?</SectionTitle>

          <p className="section-subtitle mt-4 desk:max-w-xl desk:text-lg">
            Elegí tu sucursal, armá tu pedido y mandalo por WhatsApp. Tenemos delivery y take away.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/sucursales" className="button-solid">
              Elegí tu sucursal
            </Link>
            <Link href="#tablas" className="button-outline">
              Seguir mirando la carta
            </Link>
            {site.instagramUrl && (
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button-outline"
              >
                Seguinos en Instagram
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
