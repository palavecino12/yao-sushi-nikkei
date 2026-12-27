"use client";

// Client Component: muestra la marca (link a `/`) y, a la derecha, el botón
// "Sucursales" en la portada o el botón "Menú" en `/sucursales`.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type RefObject } from "react";
import { CutleryIcon, PinIcon } from "@/components/ui/Icons";
import { LogoBadge } from "@/components/ui/LogoBadge";
import { Wave } from "@/components/ui/Wave";
import { YaoWordmark } from "@/components/ui/Wordmark";
import {
  heroHeader,
  menuSections,
  type HeaderSurface,
} from "@/data/navigation";
import { OrderCart } from "@/components/order/OrderCart";
import { DesktopNav } from "./DesktopNav";
import { onPageScroll } from "@/lib/onPageScroll";

// El carrito acompaña solo los apartados de la carta: desde "Nuestro menú" hasta las salsas.
const cartFirstSection = menuSections.findIndex((section) => section.id === "menu");
const cartLastSection = menuSections.findIndex((section) => section.id === "salsas");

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
      // Adelantamos el cambio: la nueva pantalla ya debe haber entrado un cuarto
      // del área visible para que el header acompañe el gesto antes del snap final.
      const activationLine =
        headerBottom + Math.max(0, (window.innerHeight - headerBottom) * 0.25);
      let current: string | null = null;
      for (const section of sections) {
        if (section.element.getBoundingClientRect().top <= activationLine) {
          current = section.id;
        }
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    const stopListening = onPageScroll(scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      stopListening();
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
      data-scroll-top
      aria-label="YAO Sushi Nikkei — Ir al inicio"
      className={`flex items-center gap-2.5 py-2 motion-safe:transition-colors ${
        surface === "claro" ? "text-bordo" : "text-white"
      }`}
    >
      <LogoBadge className="size-12" showRing={surface !== "claro"} />
      <YaoWordmark className="h-7 w-auto max-[22rem]:hidden" />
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
  const activeIndex = activeId
    ? menuSections.findIndex((section) => section.id === activeId)
    : -1;
  const showCart =
    isHome && activeIndex >= cartFirstSection && activeIndex <= cartLastSection;

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-50 bg-bordo motion-safe:transition-colors motion-safe:duration-300 ${
          isClaro ? "text-bordo" : "text-white"
        }`}
      >
        {/* Papel del menú: aparece con fundido sobre el bordó cuando el header es claro. */}
        <div
          aria-hidden="true"
          className={`paper-bg pointer-events-none absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300 ${
            isClaro ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center desk:max-w-[84rem] desk:px-8 justify-between px-4 max-[25rem]:px-3">
          <Brand surface={headerStyle.surface} />
          <div className="flex items-center gap-2 lg:gap-6">
            {isHome ? (
              <>
                <DesktopNav surface={headerStyle.surface} activeId={activeId} />
                {/* Siempre visible (también en celular): es la forma de llegar a las sucursales. */}
                <Link href="/sucursales" className="sticker-button">
                  <PinIcon className="h-6 w-5 text-sol max-[20rem]:hidden" />
                  Sucursales
                </Link>
              </>
            ) : (
              <Link href="/#menu" className="sticker-button">
                <CutleryIcon className="size-6 text-sol" />
                Menú
              </Link>
            )}
          </div>
        </div>

        {/* La ola queda siempre debajo del header y acompaña su fondo: bordó o papel. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full text-bordo"
        >
          <Wave />
          <div
            className={`paper-wave absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300 ${
              isClaro ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </header>
      {/* La bolsa flota abajo a la derecha y solo aparece dentro de la carta. */}
      {isHome && <OrderCart visible={showCart} />}
    </>
  );
}
