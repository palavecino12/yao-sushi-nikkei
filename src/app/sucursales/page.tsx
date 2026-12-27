import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Branches } from "@/components/sections/branches/Branches";
import { BranchesByMode } from "@/components/sections/branches/BranchesByMode";

export const metadata: Metadata = {
  title: "Sucursales | YAO Sushi Nikkei",
  description:
    "Las 3 sucursales de YAO Sushi Nikkei con delivery y take away. Elegí la tuya y hacé tu pedido por WhatsApp.",
};

export default function SucursalesPage() {
  return (
    <div className="page-scroll sucursales-snap">
      <main>
        {/*
         * El modo reserva depende de la URL y solo se conoce en el navegador. El
         * `fallback` es la página normal: así el HTML estático no sale vacío y los
         * links a `#sucursal` encuentran su destino al cargar.
         */}
        <Suspense fallback={<Branches />}>
          <BranchesByMode />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
