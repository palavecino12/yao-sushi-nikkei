"use client";

// Client Component: muestra la marca (link a `/`) y, a la derecha, el botón
// "Sucursales" en la portada o el botón "Menú" en `/sucursales`.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { CutleryIcon, PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Wave } from "@/components/ui/Wave";
import {
  heroHeader,
  menuSections,
  type HeaderSurface,
} from "@/data/navigation";
import { DesktopNav } from "./DesktopNav";

/** Devuelve el id de la última sección de la carta que ya pasó el borde del header. */
function useActiveMenuSection(
  enabled: boolean,
  headerRef: RefObject<HTMLElement | null>,
) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      const resetFrame = requestAnimationFrame(() => setActiveId(null));
      return () => cancelAnimationFrame(resetFrame);
    }

    let frame = 0;
    const sections = menuSections.flatMap((section) => {
      const element = document.getElementById(section.id);
      return element ? [{ id: section.id, element }] : [];
    });

    const update = () => {
      frame = 0;
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 64;
      let current: string | null = null;
      for (const section of sections) {
        if (section.element.getBoundingClientRect().top <= headerBottom + 1) {
          current = section.id;
        }
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [enabled, headerRef]);

  return activeId;
}

function Brand({ surface }: { surface: HeaderSurface }) {
  return (
    <Link
      href="/"
      aria-label="YAO Sushi Nikkei — Ir al inicio"
      className={`flex items-center gap-2.5 py-2 font-display text-3xl leading-none motion-safe:transition-colors ${
        surface === "claro" ? "text-bordo" : "text-white"
      }`}
    >
      <LogoBadge className="size-12" showRing={surface !== "claro"} />
      YAO
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const headerRef = useRef<HTMLElement>(null);
  const activeId = useActiveMenuSection(isHome, headerRef);
  const activeSection = isHome
    ? menuSections.find((section) => section.id === activeId)
    : undefined;
  const headerStyle = activeSection?.header ?? heroHeader;
  const isClaro = headerStyle.surface === "claro";

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 motion-safe:transition-colors motion-safe:duration-300 ${
        isClaro ? "bg-white text-bordo" : "bg-bordo text-white"
      }`}
    >
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Brand surface={headerStyle.surface} />
        <div className="flex items-center gap-2">
          {isHome ? (
            <>
              <DesktopNav surface={headerStyle.surface} />
              {/* Siempre visible (también en celular): es la forma de llegar a las sucursales. */}
              <Link href="/sucursales" className="sticker-button">
                <PinIcon className="h-6 w-5 text-sol" />
                Sucursales
              </Link>
            </>
          ) : (
            <Link href="/#tablas" className="sticker-button">
              <CutleryIcon className="size-6 text-sol" />
              Menú
            </Link>
          )}
        </div>
      </div>

      {/* La ola queda siempre debajo del header y acompaña su color. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-full motion-safe:transition-colors motion-safe:duration-300 ${
          isClaro ? "text-white" : "text-bordo"
        }`}
      >
        <Wave />
      </div>
    </header>
  );
}
