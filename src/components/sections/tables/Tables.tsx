import { Wave } from "@/components/ui/Wave";
import { TablesExperience } from "./TablesExperience";

/** Apartado único de tablas: combinadas del día o para armar, con el armado inline. */
export function Tables() {
  return (
    <section id="tablas" className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden">
      {/* Franja bordó bajo la ola del header: deja el fondo rojo continuo hasta arriba. */}
      <div aria-hidden="true" className="h-6 shrink-0 bg-bordo sm:h-10" />
      <div className="screen-scroll flex min-h-0 flex-1 flex-col bg-bordo text-center text-white">
        <TablesExperience />
      </div>
      <Wave className="shrink-0 text-bordo" />
    </section>
  );
}
