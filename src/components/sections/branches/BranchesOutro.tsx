import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Sparkles } from "@/components/ui/Sparkles";
import { Swirl } from "@/components/ui/Swirl";
import { Wave } from "@/components/ui/Wave";

/** Cierre: invita a mirar la carta. La ola bordó de abajo se une con el footer. */
export function BranchesOutro() {
  return (
    <section aria-label="Ir al menú" className="screen-section branch-screen">
      <div className="relative isolate flex min-h-full flex-col pt-6 sm:pt-10">
        <Swirl />
        <Sparkles variant={2} />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
          <Reveal className="flex flex-col items-center">
            <LogoBadge className="bob size-28" />
            <p className="title-sticker title-sticker-light mt-6 text-[clamp(2.4rem,10vw,4.5rem)]">
              ¿Ya sabés
              <br />
              qué querés?
            </p>
            <p className="mt-4 max-w-xs text-base text-white sm:text-lg">
              Mirá la carta y llegá con el antojo decidido.
            </p>
            <Link href="/#menu" className="button-pill mt-6">
              Mirá nuestro menú
            </Link>
          </Reveal>
        </div>

        <Wave className="relative z-10 shrink-0 rotate-180 text-bordo" />
      </div>
    </section>
  );
}
