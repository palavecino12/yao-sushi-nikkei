import type { CSSProperties } from "react";
import { Wave, WAVE_PATH, WAVE_VIEWBOX } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { StartersTurntable } from "./StartersTurntable";

// Máscara inferior con la misma ola que separa la sección: deja pasar la
// mesa hasta la curva blanca y la recorta con esa silueta.
const WAVE_MASK_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${WAVE_VIEWBOX}' preserveAspectRatio='none'><path fill='white' d='${WAVE_PATH}'/></svg>`;
const WAVE_MASK_IMAGE = `url("data:image/svg+xml,${encodeURIComponent(
  WAVE_MASK_SVG,
)}")`;

const bottomWaveMask: CSSProperties = {
  WebkitMaskImage: `linear-gradient(#000, #000), ${WAVE_MASK_IMAGE}`,
  WebkitMaskSize:
    "100% calc(100% - var(--wave-mask-height)), 100% var(--wave-mask-height)",
  WebkitMaskPosition: "top left, bottom left",
  WebkitMaskRepeat: "no-repeat",
  maskImage: `linear-gradient(#000, #000), ${WAVE_MASK_IMAGE}`,
  maskSize:
    "100% calc(100% - var(--wave-mask-height)), 100% var(--wave-mask-height)",
  maskPosition: "top left, bottom left",
  maskRepeat: "no-repeat",
};

export function Starters() {
  return (
    <section
      id="entradas"
      style={bottomWaveMask}
      className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden [--wave-mask-height:1.5rem] sm:[--wave-mask-height:2.5rem]"
    >
      {/* Franja blanca bajo la ola del header: deja el fondo blanco continuo hasta arriba. */}
      <div aria-hidden="true" className="h-6 shrink-0 bg-white sm:h-10" />
      {/* El contenido queda por encima de la ola inferior para que la mesa
          pueda bajar hasta la curva y recortarse con la máscara. */}
      <div className="relative z-10 min-h-0 flex-1 bg-white text-ink">
        <StartersTurntable starters={starters} />
      </div>
      <Wave className="relative shrink-0 text-white" />
    </section>
  );
}
