import { SectionTitle } from "@/components/ui/SectionTitle";
import { sushiTables } from "@/data/tables";
import { TablesCarousel } from "./TablesCarousel";

export function CustomTables() {
  return (
    <section id="tablas-armadas" className="screen-section text-center">
      <div className="mx-auto flex min-h-full w-full flex-col items-center justify-center py-8">
        <div className="px-4">
          <SectionTitle>Tablas para armar</SectionTitle>
          <p className="mx-auto mt-3 max-w-md text-sm sm:text-base">
            Elegí cuántas piezas y armamos la tabla a tu gusto.
          </p>
        </div>

        <TablesCarousel tables={sushiTables} variant="custom" />

      </div>
    </section>
  );
}
