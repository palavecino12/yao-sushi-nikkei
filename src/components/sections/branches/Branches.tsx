import { Cloud } from "@/components/ui/Cloud";
import { SectionTitle } from "@/components/ui/SectionTitle";

// Provisional: falta la información real de las sucursales.
export function Branches() {
  return (
    <section id="sucursales" className="screen-section relative px-4 text-center">
      <Cloud variant={3} className="left-[-4rem] top-8 w-44 opacity-40 sm:w-64" />
      <Cloud variant={2} className="bottom-4 right-[-3rem] w-40 opacity-40 sm:w-56" />
      <div className="relative flex min-h-full flex-col items-center justify-center py-10">
        <SectionTitle>Sucursales</SectionTitle>
        <p className="relative mx-auto mt-8 max-w-md text-lg">
          Pronto vas a encontrar acá las direcciones y los horarios de cada local.
        </p>
      </div>
    </section>
  );
}
