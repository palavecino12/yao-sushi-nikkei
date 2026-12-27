import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Branches } from "@/components/sections/branches/Branches";

export const metadata: Metadata = {
  title: "Sucursales | YAO Sushi Nikkei",
  description:
    "Las 3 sucursales de YAO Sushi Nikkei con delivery y take away. Elegí la tuya y hacé tu pedido por WhatsApp.",
};

export default function SucursalesPage() {
  return (
    <div className="page-scroll sucursales-snap">
      <main>
        <Suspense fallback={null}>
          <Branches />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
