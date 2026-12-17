import { Hero } from "@/components/sections/hero/Hero";

// Portada: dos caminos (menú y sucursales) en una sola pantalla, sin scroll.
// La carta vive en /menu y las sucursales en /sucursales.
export default function Home() {
  return (
    <main>
      <Hero />
    </main>
  );
}
