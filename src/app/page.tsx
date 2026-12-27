import { SiteFooter } from "@/components/layout/SiteFooter";
import { Contact } from "@/components/sections/contact/Contact";
import { AdditionalSauces } from "@/components/sections/additional/AdditionalSauces";
import { Hero } from "@/components/sections/hero/Hero";
import { MenuIntro } from "@/components/sections/menu/MenuIntro";
import { Poke } from "@/components/sections/poke/Poke";
import { Rolls } from "@/components/sections/rolls/Rolls";
import { SushiLibre } from "@/components/sections/sushi-libre/SushiLibre";
import { Starters } from "@/components/sections/starters/Starters";
import { Tables } from "@/components/sections/tables/Tables";

// Portada: el inicio, la intro del menú y, al seguir bajando, la carta completa (una pantalla por apartado).
// Las sucursales viven aparte, en /sucursales, y se llega desde el botón del header.
// La página solo decide el orden: cada sección vive en su propio archivo.
export default function Home() {
  return (
    <div className="page-scroll menu-snap">
      <main>
        <Hero />
        <MenuIntro />
        <SushiLibre />
        <Starters />
        <Rolls />
        <Tables />
        <Poke />
        <AdditionalSauces />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  );
}
