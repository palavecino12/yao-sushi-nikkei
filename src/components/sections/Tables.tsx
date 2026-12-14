import Image from "next/image";
import { PriceList } from "@/components/ui/PriceList";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Wave } from "@/components/ui/Wave";
import { sushiTables, type SushiTable } from "@/data/tables";

export function Tables() {
  return (
    <section id="tablas">
      <Wave className="rotate-180 text-bordo" />
      <div className="bg-bordo px-4 pb-10 pt-8 text-center text-white">
        <SectionTitle className="title-sticker-light">Tablas</SectionTitle>
        <p className="mt-4">De 15 a 100 piezas, para compartir como quieras.</p>

        {/* Las tablas crecen de tamaño según la cantidad de piezas. */}
        <ul className="mx-auto mt-10 flex max-w-6xl flex-wrap items-end justify-center gap-x-2 gap-y-8 lg:flex-nowrap">
          {sushiTables.map((table, index) => (
            <BoardPhoto key={table.pieces} table={table} sizeClass={boardSizes[index]} />
          ))}
        </ul>
      </div>
      <Wave className="text-bordo" />

      <div className="mx-auto grid max-w-5xl gap-12 px-4 py-16 md:grid-cols-2">
        <PriceList
          title="Tablas combinadas del día"
          items={sushiTables.map((t) => ({ label: `${t.pieces} piezas`, price: t.dailyPrice }))}
        />
        <PriceList
          title="Tablas para armar"
          items={sushiTables.map((t) => ({ label: `${t.pieces} piezas`, price: t.customPrice }))}
        />
        <p className="rounded-3xl border-2 border-bordo bg-white p-6 text-center md:col-span-2">
          <strong className="text-bordo">Las piezas son a elección del sushiman.</strong>
          <br />
          Trabajamos con salmón, langostino y kanikama, distribuidos en partes iguales.
        </p>
      </div>
    </section>
  );
}

// En el mismo orden que `sushiTables`: 15, 30, 45, 60 y 100 piezas.
const boardSizes = [
  "w-[23%] max-w-28 lg:w-[10%]",
  "w-[30%] max-w-40 lg:w-[17%]",
  "w-[30%] max-w-44 lg:w-[19%]",
  "w-[40%] max-w-48 lg:w-[21%]",
  "w-[48%] max-w-56 lg:w-[25%]",
];

function BoardPhoto({ table, sizeClass }: { table: SushiTable; sizeClass: string }) {
  // La tabla de 15 es más angosta que las demás.
  const shape = table.pieces === 15 ? "aspect-[48/100]" : "aspect-[63/100]";

  return (
    <li className={sizeClass}>
      {/* Las fotos tienen mucho margen: la caja recorta a la forma de la tabla. */}
      <div className={`relative overflow-hidden rounded-lg ${shape}`}>
        <Image
          src={table.image}
          alt={`Tabla de ${table.pieces} piezas`}
          fill
          sizes="(min-width: 1024px) 480px, 90vw"
          className="scale-[1.26] object-cover"
        />
      </div>
      <p className="mt-3 font-display text-2xl">{table.pieces} piezas</p>
    </li>
  );
}
