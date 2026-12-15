import Image from "next/image";
import { Landscape } from "@/components/ui/Landscape";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { site } from "@/data/site";

const channels = [
  { label: "Pedir por WhatsApp", url: site.whatsappUrl },
  { label: "Seguinos en Instagram", url: site.instagramUrl },
].filter((channel) => channel.url);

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

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {channels.length > 0 ? (
            channels.map((channel) => (
              <a key={channel.label} href={channel.url} target="_blank" rel="noopener noreferrer" className="button-solid">
                {channel.label}
              </a>
            ))
          ) : (
            <p className="max-w-md text-lg">Muy pronto vas a poder hacer tu pedido desde acá.</p>
          )}
        </div>

        <Landscape className="mx-auto mt-10 max-w-3xl opacity-75" />
      </div>
    </section>
  );
}
