import { SectionLabel } from "@/components/ui/SectionLabel";
import { extraSauces } from "@/data/rolls";

/** Adicionales informativos: se habilitan para el pedido cuando tengan precio. */
export function AdditionalSauces() {
  return (
    <section
      id="salsas"
      aria-labelledby="salsas-title"
      className="screen-section paper-bg relative isolate"
    >
      <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-12 short:py-6 text-center desk:grid desk:max-w-6xl desk:grid-cols-[1fr_1.1fr] desk:content-center desk:items-center desk:gap-x-20 desk:text-left">
        <div className="flex flex-col items-center desk:col-start-1 desk:row-start-1 desk:items-start">
          <SectionLabel id="salsas-title">Salsas</SectionLabel>
          <p className="menu-product-name mt-8 !hidden text-6xl leading-[0.95] desk:!block">El toque final</p>
          <p className="section-subtitle mt-5 text-ink desk:text-lg">
            Elegí tu favorita para acompañar el pedido.
          </p>
          <p className="mt-6 hidden text-sm font-medium text-ink/70 desk:block">
            Se pueden sumar al pedido cuando esté cargado su precio.
          </p>
        </div>
        <ul className="mt-7 grid w-full max-w-md gap-3 sm:grid-cols-2 desk:col-start-2 desk:row-start-1 desk:mt-0 desk:max-w-none desk:grid-cols-1 desk:gap-4 desklow:mb-16 desklow:gap-2.5">
          {extraSauces.map((sauce) => (
            <li
              key={sauce.name}
              className="rounded-2xl border-2 border-bordo bg-white px-4 py-3 font-display text-xl text-bordo shadow-[3px_3px_0_0_var(--color-ink)] desk:px-7 desk:py-4 desk:text-3xl desklow:py-2 desklow:text-2xl"
            >
              {sauce.name}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs font-medium text-ink/60 desk:hidden">
          Se pueden sumar al pedido cuando esté cargado su precio.
        </p>
      </div>
    </section>
  );
}
