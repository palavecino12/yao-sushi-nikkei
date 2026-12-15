import { sections } from "@/data/navigation";

// Componente de servidor. Son anclas nativas (`<a href="#rolls">`): el navegador
// se encarga de ir al apartado, sin depender de JavaScript.
export function DesktopNav() {
  return (
    <nav aria-label="Principal" className="hidden lg:block">
      <ul className="flex gap-1">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="block rounded-full px-4 py-2 text-sm font-medium hover:bg-white hover:text-bordo"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
