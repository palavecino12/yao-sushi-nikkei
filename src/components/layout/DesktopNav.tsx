import { menuSections, type HeaderSurface } from "@/data/navigation";

// Los mismos apartados del índice de la carta.
const items = menuSections.filter((section) => section.inIndex);

// Navegación de la portada (solo escritorio): marca en qué apartado estás.
// En `/sucursales` el header muestra solamente el botón para volver al menú.
export function DesktopNav({ surface, activeId }: { surface: HeaderSurface; activeId: string | null }) {
  return (
    <nav aria-label="Apartados de la carta" className="hidden lg:block">
      <ul className="flex gap-1">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              {/* `<a>` de ancla: `SmoothHashScroll` anima el viaje hasta el apartado. */}
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`block rounded-full px-4 py-1.5 font-display text-lg tracking-wide transition-colors ${
                  surface === "claro"
                    ? "hover:bg-blush aria-[current=location]:bg-bordo aria-[current=location]:text-white"
                    : "hover:bg-white/15 aria-[current=location]:bg-paper aria-[current=location]:text-bordo"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
