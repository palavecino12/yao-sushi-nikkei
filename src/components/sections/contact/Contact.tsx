import Image from "next/image";
import Link from "next/link";
import { Landscape } from "@/components/ui/Landscape";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { site } from "@/data/site";

export function Contact() {
  return (
    <section id="contacto" className="screen-section border-t-4 border-bordo px-4 text-center">
      <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center py-10">
        <Image src="/images/brand/logo-vtracer-color.svg" alt="" width={640} height={500} className="mx-auto w-48" />
        <SectionTitle className="mt-4">
          Te
          <br />
          esperamos
        </SectionTitle>

        <p className="mt-6 max-w-md text-base sm:text-lg">
          Elegí tu sucursal y hacé tu pedido por WhatsApp. Tenemos delivery y take away.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/sucursales" className="button-solid">
            Elegí tu sucursal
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

        <Landscape className="mx-auto mt-10 max-w-3xl opacity-75" />
      </div>
    </section>
  );
}
