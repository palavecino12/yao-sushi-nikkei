import { Cloud } from "@/components/ui/Cloud";
import { SectionTitle } from "@/components/ui/SectionTitle";

// Provisional: falta la información real de las sucursales.
export function Branches() {
  return (
    <section id="sucursales" className="relative overflow-hidden px-4 py-24 text-center">
      <Cloud variant={3} className="left-[-4rem] top-8 w-44 opacity-40 sm:w-64" />
      <Cloud variant={2} className="bottom-4 right-[-3rem] w-40 opacity-40 sm:w-56" />
      <SectionTitle>Sucursales</SectionTitle>
      <p className="relative mx-auto mt-8 max-w-md text-lg">
        Pronto vas a encontrar acá las direcciones y los horarios de cada local.
      </p>
    </section>
  );
}
