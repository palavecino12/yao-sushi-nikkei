import { Cloud } from "@/components/ui/Cloud";
import { RollsExperience } from "./RollsExperience";

/** Apartado de rolls: pestañas Rolls / Hot Rolls sobre el mismo fondo papel. */
export function Rolls() {
  return (
    <section id="rolls" className="screen-section relative pt-6 sm:pt-10">
      <Cloud variant={1} className="right-[-2rem] top-12 w-40 opacity-40 sm:top-16 sm:w-64" />
      <RollsExperience />
    </section>
  );
}
