import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { TablesExperience } from "./TablesExperience";

/** Apartado único de tablas: combinadas del día o para armar, con el armado inline. */
export function Tables() {
  return (
    // La máscara ondulada recorta toda la sección (fondo incluido): el bordó
    // con su luz y su piso se corta con la curva y abajo aparece el papel.
    <section
      id="tablas"
      style={bottomWaveMaskStyle}
      className={`relative isolate flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-bordo ${bottomWaveSize}`}
    >
      <StageBackdrop tone="dark" />
      {/* Aire bajo la ola del header: deja ver el escenario, no una franja lisa. */}
      <div aria-hidden="true" className="h-6 shrink-0 sm:h-10" />
      <div className="screen-scroll relative z-10 flex min-h-0 flex-1 flex-col text-center text-white">
        <TablesExperience />
      </div>
      {/* Reserva el alto de la ola: la máscara corta el escenario, no el contenido. */}
      <div aria-hidden="true" className="h-6 shrink-0 sm:h-10" />
    </section>
  );
}
