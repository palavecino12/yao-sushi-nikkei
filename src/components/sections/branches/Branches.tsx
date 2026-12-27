import { branches } from "@/data/branches";
import { BranchesIntro } from "./BranchesIntro";
import { BranchesOutro } from "./BranchesOutro";
import { BranchScene } from "./BranchScene";

/**
 * Devuelve varias <section> sueltas (un fragmento) para que queden como hijas directas
 * del <main className="sucursales-snap"> y el scroll-snap las tome una por una.
 */
export function Branches({ isReserving = false }: { isReserving?: boolean }) {
  return (
    <>
      <BranchesIntro isReserving={isReserving} />
      {branches.map((branch, index) => (
        <BranchScene
          key={branch.slug}
          branch={branch}
          index={index}
          total={branches.length}
          isReserving={isReserving}
        />
      ))}
      <BranchesOutro />
    </>
  );
}
