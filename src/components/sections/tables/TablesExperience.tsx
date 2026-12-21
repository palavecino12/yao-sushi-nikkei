"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { useOrder } from "@/components/order/OrderProvider";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { rollPhotos, rolls } from "@/data/rolls";
import { combinedTableInfo, sushiTables } from "@/data/tables";
import { CustomTableBuilder } from "./CustomTableBuilder";
import { TablesCarousel } from "./TablesCarousel";

type Mode = "daily" | "custom";
type Assembly = Record<number, string>; // índice de lugar -> nombre del roll

const rollImages = Object.fromEntries(
  rolls.map((roll, index) => [roll.name, rollPhotos[index % rollPhotos.length]]),
);

const modeOptions: { value: Mode; label: string; description: string }[] = [
  {
    value: "daily",
    label: "Combinada",
    description: combinedTableInfo.description,
  },
  {
    value: "custom",
    label: "Para armar",
    description: "Seleccioná la cantidad de piezas y armá la tabla a tu gusto.",
  },
];

/**
 * Selector de modo + carrusel compartido + armado inline. El carrusel conserva
 * la tabla activa al cambiar de modo y las tablas armadas no se pierden.
 */
export function TablesExperience() {
  const { addItem } = useOrder();
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("daily");
  const [selectedPieces, setSelectedPieces] = useState<number | null>(null);
  const [openingPieces, setOpeningPieces] = useState<number | null>(null);
  const [returnPieces, setReturnPieces] = useState<number>(sushiTables[0].pieces);
  const [returning, setReturning] = useState(false);
  const [assemblies, setAssemblies] = useState<Record<number, Assembly>>({});

  const isOpening = openingPieces !== null;
  const isBusy = isOpening || returning;
  const selectedTable =
    selectedPieces === null
      ? null
      : (sushiTables.find((table) => table.pieces === selectedPieces) ?? null);
  const activeMode = modeOptions.find((option) => option.value === mode) ?? modeOptions[0];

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

  // Primero salen las tablas vecinas y el encabezado; recién después se monta el armado.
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
  // y la vuelta retardada del encabezado.
  useEffect(() => {
    if (!returning) return;

    const timer = window.setTimeout(
      () => setReturning(false),
      reduceMotion ? 0 : 900,
    );

    return () => window.clearTimeout(timer);
  }, [returning, reduceMotion]);

  function handleModeChange(nextMode: Mode) {
    if (nextMode === mode || isBusy || selectedPieces !== null) return;
    setMode(nextMode);
  }

  function handleSelectTable(pieces: number) {
    if (mode !== "custom" || isOpening || selectedPieces !== null) return;
    setReturning(false);
    setReturnPieces(pieces);
    setOpeningPieces(pieces);
  }

  function handleConfirm(assembly: Assembly) {
    if (selectedPieces === null) return;
    const table = sushiTables.find((item) => item.pieces === selectedPieces);
    if (table) {
      // Agrupamos por roll: "6 x Salmón" se lee mucho mejor que repetir el nombre seis veces.
      const counts: Record<string, number> = {};
      for (const rollName of Object.values(assembly)) {
        counts[rollName] = (counts[rollName] ?? 0) + 1;
      }
      const detail = Object.entries(counts)
        .sort(([first], [second]) => first.localeCompare(second, "es"))
        .map(([rollName, amount]) => `${amount} x ${rollName}`)
        .join(", ");

      addItem({
        id: `table-custom-${table.pieces}-${detail}`,
        name: `Tabla para armar · ${table.pieces} piezas`,
        price: table.customPrice,
        image: table.emptyImage,
        detail,
      });
    }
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
    <LayoutGroup>
      <div className="mx-auto flex min-h-full w-full flex-1 flex-col items-center justify-center py-4 short:py-2">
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
              initial={returning ? (reduceMotion ? false : { opacity: 0, y: -36 }) : false}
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
              className="relative z-0 flex flex-col items-center px-4"
            >
              <SectionTitle className="title-sticker-light short:text-3xl">Tablas</SectionTitle>

              <div
                role="group"
                aria-label="Tipo de tabla"
                className="mt-2 inline-flex items-center gap-1 rounded-2xl border-2 border-ink bg-vino p-1 shadow-[3px_3px_0_0_var(--color-ink)] short:mt-1.5"
              >
                {modeOptions.map((option) => {
                  const isActive = option.value === mode;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleModeChange(option.value)}
                      aria-pressed={isActive}
                      disabled={isBusy}
                      className={`relative cursor-pointer rounded-xl px-3 py-1.5 font-display text-base leading-none transition-colors short:py-1 disabled:cursor-default sm:px-4 sm:text-lg ${
                        isActive ? "text-bordo" : "text-white/85 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="tables-mode-indicator"
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl bg-blush shadow-[2px_2px_0_0_var(--color-ink)]"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 480, damping: 38 }
                          }
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={mode}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reduceMotion ? 0.15 : 0.22, ease: "easeOut" }}
                  className="mx-auto mt-2 max-w-md px-4 text-sm short:mt-1 short:text-xs sm:text-base"
                >
                  {activeMode.description}
                </motion.p>
              </AnimatePresence>
            </motion.div>

            <TablesCarousel
              tables={sushiTables}
              variant={mode}
              initialPieces={returnPieces}
              onSelectTable={mode === "custom" ? handleSelectTable : undefined}
              filledByPieces={filledByPieces}
              leavingPieces={openingPieces}
              returning={returning}
            />
          </motion.div>
        )}
      </div>
    </LayoutGroup>
  );
}
