import { PriceList } from "@/components/ui/PriceList";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { sushiTables } from "@/data/tables";

export function CustomTables() {
  return (
    <section id="tablas-armadas" className="screen-section px-4 text-center">
      <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center py-8">
        <SectionTitle>Tablas para armar</SectionTitle>
        <p className="mt-4">Elegí cuántas piezas y armamos la tabla a tu gusto.</p>

        <div className="mt-8 w-full text-left">
          <PriceList
            title="Precios"
            items={sushiTables.map((t) => ({ label: `${t.pieces} piezas`, price: t.customPrice }))}
          />
        </div>

        <p className="mt-8 rounded-3xl border-2 border-bordo bg-white p-6">
          <strong className="text-bordo">Las piezas son a elección del sushiman.</strong>
          <br />
          Trabajamos con salmón, langostino y kanikama, distribuidos en partes iguales.
        </p>
      </div>
    </section>
  );
}
