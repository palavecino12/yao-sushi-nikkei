import Link from "next/link";
import { mainNav, type HeaderSurface } from "@/data/navigation";

// Navegación de la portada (solo desktop). En `/sucursales` el header muestra
// solamente el botón para volver al menú.
export function DesktopNav({ surface }: { surface: HeaderSurface }) {
  return (
    <nav aria-label="Principal" className="hidden lg:block">
      <ul className="flex gap-1">
        {mainNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                surface === "claro"
                  ? "hover:bg-bordo hover:text-white"
                  : "hover:bg-white hover:text-bordo"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
