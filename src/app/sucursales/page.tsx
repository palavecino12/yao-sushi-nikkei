import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Branches } from "@/components/sections/branches/Branches";

export const metadata: Metadata = {
  title: "Sucursales | YAO Sushi Nikkei",
  description:
    "Las 3 sucursales de YAO Sushi Nikkei con delivery y take away. Elegí la tuya y hacé tu pedido por WhatsApp.",
};

export default function SucursalesPage() {
  return (
    <>
      <main className="sucursales-snap">
        <Branches />
      </main>
      <SiteFooter />
    </>
  );
}
