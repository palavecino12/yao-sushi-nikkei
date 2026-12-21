import { extraSauces } from "@/data/rolls";

/** Adicionales informativos: se habilitan para el pedido cuando tengan precio. */
export function AdditionalSauces() {
  return (
    <section
      id="salsas"
      aria-labelledby="salsas-title"
      className="screen-section paper-bg relative isolate"
    >
      <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-12 text-center">
        <h2
          id="salsas-title"
          className="title-sticker text-[clamp(2.8rem,12vw,5rem)]"
        >
          Salsas adicionales
        </h2>
        <p className="mt-4 max-w-sm text-sm text-ink/75 sm:text-base">
          Elegí tu favorita para acompañar el pedido.
        </p>
        <ul className="mt-7 grid w-full max-w-md gap-3 sm:grid-cols-2">
          {extraSauces.map((sauce) => (
            <li
              key={sauce}
              className="rounded-2xl border-2 border-bordo bg-white px-4 py-3 font-display text-xl text-bordo shadow-[3px_3px_0_0_var(--color-ink)]"
            >
              {sauce}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs font-medium text-ink/60">
          Se pueden sumar al pedido cuando esté cargado su precio.
        </p>
      </div>
    </section>
  );
}
