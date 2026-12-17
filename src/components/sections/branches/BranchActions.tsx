import type { Branch } from "@/data/branches";
import { whatsappUrl } from "@/lib/whatsapp";

type BranchActionsProps = {
  branch: Branch;
};

const ORDER_MESSAGE = "¡Hola YAO! Quiero hacer un pedido.";

export function BranchActions({ branch }: BranchActionsProps) {
  return (
    <div className="mt-5 flex flex-1 flex-col justify-end">
      <a
        href={whatsappUrl(branch.whatsapp, ORDER_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="button-solid flex w-full items-center justify-center text-center"
      >
        Hacer pedido por WhatsApp
      </a>
      <p className="mt-2 text-center text-xs text-ink/65">
        WhatsApp {branch.whatsappDisplay}
      </p>

      <a
        href={branch.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="button-outline mt-3 inline-flex w-full items-center justify-center text-center"
      >
        Ver en Maps
      </a>
    </div>
  );
}
