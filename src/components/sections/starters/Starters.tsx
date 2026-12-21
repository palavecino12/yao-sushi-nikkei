import { StageBackdrop } from "@/components/ui/StageBackdrop";
import { bottomWaveMaskStyle, bottomWaveSize } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { StartersTurntable } from "./StartersTurntable";

export function Starters() {
  return (
    // La máscara ondulada recorta toda la sección: la mesa baja hasta la curva
    // y abajo se ve el papel del body, igual que en Rolls y Contacto.
    <section
      id="entradas"
      style={bottomWaveMaskStyle}
      className={`relative flex h-[calc(100dvh-4rem)] flex-col overflow-hidden ${bottomWaveSize}`}
    >
      <StageBackdrop tone="light" />
      <div className="relative z-10 min-h-0 flex-1 text-ink">
        <StartersTurntable starters={starters} />
      </div>
    </section>
  );
}
