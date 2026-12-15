import { site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="snap-end bg-bordo px-4 py-8 text-center text-white">
      <p className="font-display text-2xl">{site.name}</p>
      <p className="mt-2 text-sm">Precios válidos en efectivo o transferencia.</p>
    </footer>
  );
}
