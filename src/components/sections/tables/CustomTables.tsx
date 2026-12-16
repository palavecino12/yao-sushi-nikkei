"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { rollPhotos, rolls } from "@/data/rolls";
import { sushiTables } from "@/data/tables";
import { CustomTableBuilder } from "./CustomTableBuilder";
import { TablesCarousel } from "./TablesCarousel";

type Assembly = Record<number, string>; // índice de lugar -> nombre del roll

const rollImages = Object.fromEntries(
  rolls.map((roll, index) => [roll.name, rollPhotos[index % rollPhotos.length]]),
);

export function CustomTables() {
  const reduceMotion = useReducedMotion();
  const [selectedPieces, setSelectedPieces] = useState<number | null>(null);
  const [openingPieces, setOpeningPieces] = useState<number | null>(null);
  const [returnPieces, setReturnPieces] = useState<number>(sushiTables[0].pieces);
  const [returning, setReturning] = useState(false);
  const [assemblies, setAssemblies] = useState<Record<number, Assembly>>({});

  const isOpening = openingPieces !== null;
  const selectedTable =
    selectedPieces === null
      ? null
      : (sushiTables.find((table) => table.pieces === selectedPieces) ?? null);

  const filledByPieces = useMemo(() => {
    const result: Record<number, Record<number, string>> = {};

    for (const [pieces, assembly] of Object.entries(assemblies)) {
      const filled: Record<number, string> = {};
      for (const [slot, rollName] of Object.entries(assembly)) {
        filled[Number(slot)] = rollImages[rollName];
      }
      result[Number(pieces)] = filled;
    }

    return result;
  }, [assemblies]);

  // Primero salen las tablas vecinas y el título; recién después se monta el armado.
  useEffect(() => {
    if (openingPieces === null) return;

    const timer = window.setTimeout(
      () => {
        setSelectedPieces(openingPieces);
        setOpeningPieces(null);
      },
      reduceMotion ? 0 : 280,
    );

    return () => window.clearTimeout(timer);
  }, [openingPieces, reduceMotion]);

  // El retorno dura lo mismo que la bajada de la tabla, la entrada de las vecinas
  // y la vuelta retardada del título.
  useEffect(() => {
    if (!returning) return;

    const timer = window.setTimeout(
      () => setReturning(false),
      reduceMotion ? 0 : 900,
    );

    return () => window.clearTimeout(timer);
  }, [returning, reduceMotion]);

  function handleSelectTable(pieces: number) {
    if (isOpening || selectedPieces !== null) return;
    setReturning(false);
    setReturnPieces(pieces);
    setOpeningPieces(pieces);
  }

  function handleConfirm(assembly: Assembly) {
    if (selectedPieces === null) return;
    setAssemblies((previous) => ({ ...previous, [selectedPieces]: assembly }));
    setReturnPieces(selectedPieces);
    setReturning(true);
    setSelectedPieces(null);
  }

  function handleCancel() {
    setReturning(true);
    setSelectedPieces(null);
  }

  function handleClear() {
    if (selectedPieces === null) return;
    setAssemblies((previous) => ({ ...previous, [selectedPieces]: {} }));
  }

  return (
    <section id="tablas-armadas" className="screen-section text-center">
      <LayoutGroup>
      <div className="mx-auto flex min-h-full w-full flex-col items-center justify-center py-8">
        {selectedTable ? (
          <CustomTableBuilder
            key={`build-${selectedTable.pieces}`}
            table={selectedTable}
            initialAssembly={assemblies[selectedTable.pieces] ?? {}}
            rollImages={rollImages}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            onClear={handleClear}
          />
        ) : (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            className="flex w-full flex-col items-center"
          >
            <motion.div
              initial={
                returning ? (reduceMotion ? false : { opacity: 0, y: -36 }) : false
              }
              animate={
                reduceMotion
                  ? { opacity: isOpening ? 0 : 1 }
                  : isOpening
                    ? { opacity: 0, y: -70 }
                    : { opacity: 1, y: 0 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.32,
                delay: reduceMotion ? 0 : returning ? 0.4 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-0 px-4"
            >
              <SectionTitle>Tablas para armar</SectionTitle>
              <p className="mx-auto mt-3 max-w-md text-sm sm:text-base">
                Elegí cuántas piezas y armamos la tabla a tu gusto.
              </p>
            </motion.div>

            <TablesCarousel
              tables={sushiTables}
              variant="custom"
              initialPieces={returnPieces}
              onSelectTable={handleSelectTable}
              filledByPieces={filledByPieces}
              leavingPieces={openingPieces}
              returning={returning}
            />
          </motion.div>
        )}
      </div>
      </LayoutGroup>
    </section>
  );
}
