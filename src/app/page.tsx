import { Branches } from "@/components/sections/Branches";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Poke } from "@/components/sections/Poke";
import { Rolls } from "@/components/sections/Rolls";
import { Starters } from "@/components/sections/Starters";
import { Tables } from "@/components/sections/Tables";

// La página solo decide el orden: cada sección vive en su propio archivo.
export default function Home() {
  return (
    <main>
      <Hero />
      <Tables />
      <Rolls />
      <Poke />
      <Starters />
      <Branches />
      <Contact />
    </main>
  );
}
