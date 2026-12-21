import { PinIcon } from "@/components/ui/Icons";

type BranchMapProps = {
  branchName: string;
  mapQuery: string;
  mapsUrl: string;
  isOpen: boolean;
};

const mapHeight =
  "h-[clamp(9rem,25dvh,22rem)] short:h-[clamp(7rem,20dvh,22rem)] md:h-[clamp(14rem,42dvh,26rem)]";

export function BranchMap({
  branchName,
  mapQuery,
  mapsUrl,
  isOpen,
}: BranchMapProps) {
  if (!isOpen) return null;

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    mapQuery,
  )}&output=embed`;

  return (
    <div className="mt-5 overflow-hidden rounded-[1.75rem] border-4 border-ink bg-blush shadow-[5px_5px_0_0_var(--color-ink)] md:mt-0">
      <iframe
        title={`Mapa de la sucursal ${branchName}`}
        src={mapEmbedUrl}
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className={`block ${mapHeight} w-full border-0`}
      />
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="button-pill-ink flex min-h-12 w-full items-center justify-center rounded-none border-t-2 border-ink shadow-none"
      >
        <PinIcon className="size-5 text-sol" />
        Ver en Google Maps
      </a>
    </div>
  );
}
