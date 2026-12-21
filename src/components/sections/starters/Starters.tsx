import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { StartersTurntable } from "./StartersTurntable";

export function Starters() {
  return (
    // La máscara ondulada recorta toda la sección: el bordó
    // con su luz y su piso se corta con la curva y abajo aparece el papel.
    <section
      id="entradas"
      style={bottomWaveMaskStyle}
      className={`relative flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-bordo ${bottomWaveSize}`}
    >
      <StageBackdrop tone="dark" />
      <div className="relative z-10 min-h-0 flex-1 text-white">
        <StartersTurntable starters={starters} />
      </div>
    </section>
  );
}
