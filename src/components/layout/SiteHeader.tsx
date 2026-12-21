"use client";

// Client Component: en la portada muestra la marca y el botón "Sucursales"; en
// `/sucursales` deja solo la flechita para volver al inicio y la marca.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PinIcon } from "@/components/ui/Icons";
import { DesktopNav } from "./DesktopNav";

function Brand({ linked = false }: { linked?: boolean }) {
  const content = (
    <>
      <span className="grid size-12 place-items-center rounded-full bg-white">
        <Image src="/images/brand/logo-vtracer-color.svg" alt="" width={44} height={34} />
      </span>
      YAO
    </>
  );

  if (!linked) {
    return <span className="flex items-center gap-2 font-display text-3xl">{content}</span>;
  }

  return (
    <Link href="/" className="flex items-center gap-2 font-display text-3xl">
      {content}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className="sticky top-0 z-50 bg-bordo text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {isHome ? (
          <>
            <Brand linked />
            <div className="flex items-center gap-2">
              <DesktopNav />
              {/* Siempre visible (también en celular): es la forma de llegar a las sucursales. */}
              <Link
                href="/sucursales"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-bordo transition-colors hover:bg-blush"
              >
                <PinIcon className="h-5 w-4 text-sol" />
                Sucursales
              </Link>
            </div>
          </>
        ) : (
          <>
            <Link
              href="/"
              aria-label="Volver al inicio"
              className="grid size-11 place-items-center rounded-full bg-white text-bordo transition-colors hover:bg-blush"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
            <Brand />
          </>
        )}
      </div>
    </header>
  );
}
