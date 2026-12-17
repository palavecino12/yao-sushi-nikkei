import type { Branch } from "@/data/branches";
import { BranchActions } from "./BranchActions";

type BranchCardProps = {
  branch: Branch;
};

export function BranchCard({ branch }: BranchCardProps) {
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    branch.mapQuery,
  )}&output=embed`;

  return (
    <article className="flex flex-col overflow-hidden rounded-[2rem] border-[3px] border-bordo bg-white text-left shadow-[8px_8px_0_0_var(--color-bordo)]">
      {/* El mapa va primero: la dirección se ve antes que cualquier texto. */}
      <div className="relative border-b-[3px] border-bordo bg-blush">
        <iframe
          title={`Mapa de la sucursal ${branch.name}`}
          src={mapEmbedUrl}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="block aspect-[4/3] w-full border-0"
        />
        {branch.note && (
          <span className="absolute left-3 top-3 rounded-full bg-sol px-3 py-1 text-xs font-bold text-white shadow-[2px_2px_0_0_var(--color-bordo)]">
            {branch.note}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="title-sticker text-3xl sm:text-4xl">{branch.name}</h3>
        <p className="mt-3 text-base font-medium">{branch.address}</p>
        {branch.locality && (
          <p className="text-sm text-ink/70">{branch.locality}</p>
        )}

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Servicios">
          {branch.services.map((service) => (
            <li
              key={service}
              className="rounded-full border border-bordo/20 bg-blush px-3 py-1 text-xs font-bold text-bordo"
            >
              {service}
            </li>
          ))}
        </ul>

        <BranchActions branch={branch} />
      </div>
    </article>
  );
}
