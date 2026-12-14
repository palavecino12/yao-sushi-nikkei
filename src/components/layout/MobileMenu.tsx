"use client";

// Es el único Client Component del sitio: necesita estado (abierto/cerrado)
// y eventos del navegador (clic y teclado).
import Link from "next/link";
import { useEffect, useState } from "react";
import { sections } from "@/data/navigation";

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="menu-movil"
        className="rounded-full border-2 border-white px-4 py-1.5 text-sm font-bold"
      >
        {isOpen ? "Cerrar" : "Menú"}
      </button>

      {isOpen && (
        <nav
          id="menu-movil"
          aria-label="Principal"
          className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto bg-bordo px-4 pb-6"
        >
          <ul>
            {sections.map((section) => (
              <li key={section.id} className="border-t border-white/25">
                <Link
                  href={`/#${section.id}`}
                  onClick={() => setIsOpen(false)}
                  className="block py-3 font-display text-3xl"
                >
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
