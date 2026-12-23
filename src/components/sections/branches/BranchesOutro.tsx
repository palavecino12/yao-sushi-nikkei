import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Sparkles } from "@/components/ui/Sparkles";
import { Swirl } from "@/components/ui/Swirl";
import { Wave } from "@/components/ui/Wave";

/** Cierre: conecta la elección de sucursal con la carta. La ola bordó se une con el footer. */
export function BranchesOutro() {
  return (
    <section aria-label="Continuar con el pedido" className="screen-section branch-screen">
      <div className="relative isolate flex min-h-full flex-col pt-6 sm:pt-10">
        <Swirl />
        <Sparkles variant={2} />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
          <Reveal className="flex flex-col items-center">
            <LogoBadge className="bob size-28" />
            <SectionTitle className="title-sticker-light mt-6">
              ¿Ya elegiste dónde pedir?
            </SectionTitle>
            <p className="section-subtitle mt-4 text-white">
              Ahora elegí tus favoritos en la carta y armá tu pedido.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/#menu" className="button-pill">
                Mirá nuestro menú
              </Link>
              <a href="#sucursales" className="button-pill-ink">
                Elegir otra sucursal
              </a>
            </div>
          </Reveal>
        </div>

        <Wave className="relative z-10 shrink-0 rotate-180 text-bordo" />
      </div>
    </section>
  );
}
