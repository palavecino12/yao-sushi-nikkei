import { SectionTitle } from "@/components/ui/SectionTitle";
import { Wave } from "@/components/ui/Wave";
import { combinedTableInfo, sushiTables } from "@/data/tables";
import { TablesCarousel } from "./TablesCarousel";

export function Tables() {
  return (
    <section id="tablas" className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden">
      <Wave className="shrink-0 rotate-180 text-bordo" />
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-bordo py-4 text-center text-white">
        <div className="px-4">
          <SectionTitle className="title-sticker-light">Tablas combinadas del día</SectionTitle>
          <p className="mx-auto mt-2 max-w-md text-sm sm:text-base">
            {combinedTableInfo.description}
          </p>
        </div>

        <TablesCarousel tables={sushiTables} />
      </div>
      <Wave className="shrink-0 text-bordo" />
    </section>
  );
}
