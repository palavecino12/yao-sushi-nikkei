import { Branches } from "@/components/sections/branches/Branches";
import { Contact } from "@/components/sections/contact/Contact";
import { Hero } from "@/components/sections/hero/Hero";
import { Poke } from "@/components/sections/poke/Poke";
import { Rolls } from "@/components/sections/rolls/Rolls";
import { Starters } from "@/components/sections/starters/Starters";
import { CustomTables } from "@/components/sections/tables/CustomTables";
import { Tables } from "@/components/sections/tables/Tables";

// La página solo decide el orden: cada sección vive en su propio archivo.
export default function Home() {
  return (
    <main>
      <Hero />
      <Tables />
      <CustomTables />
      <Rolls />
      <Poke />
      <Starters />
      <Branches />
      <Contact />
    </main>
  );
}
