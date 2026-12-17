import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/contact/Contact";
import { Poke } from "@/components/sections/poke/Poke";
import { Rolls } from "@/components/sections/rolls/Rolls";
import { Starters } from "@/components/sections/starters/Starters";
import { CustomTables } from "@/components/sections/tables/CustomTables";
import { Tables } from "@/components/sections/tables/Tables";

export const metadata: Metadata = {
  title: "Menú | YAO Sushi Nikkei",
  description:
    "Tablas combinadas y para armar, rolls, hot rolls, poke y entradas de YAO Sushi Nikkei.",
};

// La página solo decide el orden: cada sección vive en su propio archivo.
export default function MenuPage() {
  return (
    <>
      <main className="menu-snap">
        <Tables />
        <CustomTables />
        <Rolls />
        <Poke />
        <Starters />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
