import Link from "next/link";
import { mainNav } from "@/data/navigation";

// Navegación de la portada (solo desktop). En `/sucursales` el header muestra
// solamente la flechita para volver al inicio.
export function DesktopNav() {
  return (
    <nav aria-label="Principal" className="hidden lg:block">
      <ul className="flex gap-1">
        {mainNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block rounded-full px-4 py-2 text-sm font-medium hover:bg-white hover:text-bordo"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
