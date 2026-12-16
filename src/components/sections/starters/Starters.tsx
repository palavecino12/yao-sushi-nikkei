import { Wave } from "@/components/ui/Wave";
import { starters } from "@/data/starters";
import { StartersTurntable } from "./StartersTurntable";

export function Starters() {
  return (
    <section id="entradas" className="flex h-[calc(100svh-4rem)] flex-col overflow-hidden">
      <Wave className="shrink-0 rotate-180 text-bordo" />
      <div className="relative min-h-0 flex-1 overflow-hidden bg-bordo text-white">
        <StartersTurntable starters={starters} />
      </div>
      <Wave className="shrink-0 text-bordo" />
    </section>
  );
}
