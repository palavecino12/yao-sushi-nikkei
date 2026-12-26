"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useOrder } from "@/components/order/OrderProvider";
import { ModeSwitch } from "@/components/ui/ModeSwitch";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { rollPhotos, rolls } from "@/data/rolls";
import { combinedTableInfo, sushiTables } from "@/data/tables";
import { usePreloadImages } from "@/lib/usePreloadImages";
import { CustomTableBuilder, type TableReturnOrigin } from "./CustomTableBuilder";
import { PICKER_IMAGE_QUALITY, PICKER_IMAGE_SIZES } from "./RollsPicker";
import { BOARD_IMAGE_SIZES, TableBoard } from "./TableBoard";
import { TABLE_PHOTO_QUALITY, TABLE_PHOTO_SIZES } from "./TableCard";
import { TablesCarousel } from "./TablesCarousel";
import { TABLE_MOTION, TABLE_TIMERS } from "./tableMotion";

type Mode = "daily" | "custom";
type Assembly = Record<number, string>; // índice de lugar -> nombre del roll
type TableDraft = {
  assembly: Assembly;
  filled: Record<number, string>;
};
// "cancel": vuelve con el morph compartido (giro 90°→0° hasta su lugar);
// "added": viajó al carrito y el carrusel reaparece con una entrada derecha y suave.
type ReturnMode = "cancel" | "added";

type TableReturnFlight = {
  pieces: number;
  origin: TableReturnOrigin;
  target?: TableReturnOrigin;
  filled: Record<number, string>;
};

const rollImages = Object.fromEntries(
  rolls.map((roll, index) => [roll.name, rollPhotos[index % rollPhotos.length]]),
);

// Todo lo que se puede llegar a ver en el apartado, en cualquiera de los dos modos.
const tableImages = [
  ...sushiTables.flatMap((table) => [
    { src: table.image, sizes: TABLE_PHOTO_SIZES, quality: TABLE_PHOTO_QUALITY },
    { src: table.emptyImage, sizes: BOARD_IMAGE_SIZES },
  ]),
  ...rollPhotos.map((src) => ({
    src,
    sizes: PICKER_IMAGE_SIZES,
    quality: PICKER_IMAGE_QUALITY,
  })),
];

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
  const [returnMode, setReturnMode] = useState<ReturnMode | null>(null);
  const [cancelFlight, setCancelFlight] = useState<TableReturnFlight | null>(null);
  const [tableDrafts, setTableDrafts] = useState<Record<number, TableDraft>>({});
  const isReturning = returnMode !== null;
  const rootRef = useRef<HTMLDivElement>(null);
  const isNear = usePreloadImages(rootRef, tableImages);

  const isOpening = openingPieces !== null;
  const isBusy = isOpening || isReturning;
  const selectedTable =
    selectedPieces === null
      ? null
      : (sushiTables.find((table) => table.pieces === selectedPieces) ?? null);
  const activeMode = modeOptions.find((option) => option.value === mode) ?? modeOptions[0];

  // El destino se mide después de montar el carrusel. La tabla que vuelve se
  // dibuja en una capa fija para que ningún overflow de la pantalla la recorte.
  useEffect(() => {
    // Mientras siga el armado, todavía no hay tarjeta de destino para medir.
    if (selectedPieces !== null) return;
    if (!cancelFlight || reduceMotion || cancelFlight.target) return;

    const frame = window.requestAnimationFrame(() => {
      const card = document.querySelector<HTMLElement>(
        `[data-table-card="${cancelFlight.pieces}"]`,
      );
      if (!card) return;
      const rect = card.getBoundingClientRect();
      setCancelFlight((current) =>
        current && current.pieces === cancelFlight.pieces
          ? {
              ...current,
              target: {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height,
              },
            }
          : current,
      );
    });

    return () => window.cancelAnimationFrame(frame);
  }, [cancelFlight, reduceMotion, selectedPieces]);

  // Primero salen las tablas vecinas y el encabezado; recién después se monta el armado.
  useEffect(() => {
    if (openingPieces === null) return;

    const timer = window.setTimeout(
      () => {
        setSelectedPieces(openingPieces);
        setOpeningPieces(null);
      },
      reduceMotion ? 0 : TABLE_TIMERS.openDelayMs,
    );

    return () => window.clearTimeout(timer);
  }, [openingPieces, reduceMotion]);

  // El retorno "cancel" espera a que termine el morph compartido; el "added"
  // acompaña la entrada de la tabla activa y las vecinas. El selector se
  // habilita cuando el retorno termina.
  useEffect(() => {
    if (returnMode === null) return;

    const duration =
      returnMode === "cancel"
        ? TABLE_TIMERS.cancelReturnMs
        : TABLE_TIMERS.addedReturnMs;
    const timer = window.setTimeout(
      () => setReturnMode(null),
      reduceMotion ? 0 : duration,
    );

    return () => window.clearTimeout(timer);
  }, [returnMode, reduceMotion]);

  function handleModeChange(nextMode: Mode) {
    if (nextMode === mode || isBusy || selectedPieces !== null) return;
    setMode(nextMode);
  }

  function handleSelectTable(pieces: number) {
    if (mode !== "custom" || isBusy || selectedPieces !== null) return;
    setReturnMode(null);
    setReturnPieces(pieces);
    setOpeningPieces(pieces);
  }

  function handleConfirm(assembly: Assembly, filled: Record<number, string>) {
    if (selectedPieces === null) return;
    const table = sushiTables.find((item) => item.pieces === selectedPieces);
    if (table) {
      // Agrupamos por pieza: "6 de Salmón" se lee mucho mejor que repetir el nombre seis veces.
      const counts: Record<string, number> = {};
      for (const rollName of Object.values(assembly)) {
        counts[rollName] = (counts[rollName] ?? 0) + 1;
      }
      const detail = Object.entries(counts)
        .sort(([first], [second]) => first.localeCompare(second, "es"))
        .map(([rollName, amount]) => `${amount} de ${rollName}`)
        .join(", ");

      // `filled` guarda la foto de cada lugar para dibujar la tabla llena en el carrito.
      addItem({
        id: `table-custom-${table.pieces}-${detail}`,
        name: `Tabla para armar de ${table.pieces} piezas`,
        price: table.customPrice,
        image: table.emptyImage,
        detail,
        table: {
          pieces: table.pieces,
          image: table.emptyImage,
          filled,
        },
      });
    }
    setTableDrafts((current) => {
      if (!(selectedPieces in current)) return current;
      const next = { ...current };
      delete next[selectedPieces];
      return next;
    });
    setReturnPieces(selectedPieces);
    setReturnMode("added");
    setSelectedPieces(null);
  }

  function handleCancelStart(
    origin: TableReturnOrigin,
    filled: Record<number, string>,
  ) {
    if (selectedPieces === null) return;
    setCancelFlight({ pieces: selectedPieces, origin, filled });
  }

  function handleCancel(
    _origin?: TableReturnOrigin,
    filled: Record<number, string> = {},
    assembly: Assembly = {},
  ) {
    if (selectedPieces !== null) {
      setTableDrafts((current) => ({
        ...current,
        [selectedPieces]: { assembly, filled },
      }));
    }
    setReturnMode("cancel");
    setSelectedPieces(null);
  }

  return (
    <LayoutGroup>
      <div ref={rootRef} className="mx-auto flex min-h-full w-full flex-1 flex-col items-center justify-center-safe">
        {selectedTable ? (
          <CustomTableBuilder
            key={`build-${selectedTable.pieces}`}
            table={selectedTable}
            initialAssembly={tableDrafts[selectedTable.pieces]?.assembly ?? {}}
            rollImages={rollImages}
            initialFilled={tableDrafts[selectedTable.pieces]?.filled}
            onConfirm={handleConfirm}
            onCancelStart={handleCancelStart}
            onCancel={handleCancel}
          />
        ) : (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            className="flex w-full flex-col items-center desk:grid desk:max-w-[84rem] desk:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] desk:grid-rows-[auto_auto] desk:content-center desk:gap-x-6 desk:px-8"
          >
            <motion.div
              initial={isReturning ? (reduceMotion ? false : { opacity: 0, y: -36 }) : false}
              animate={
                reduceMotion
                  ? { opacity: isOpening ? 0 : 1 }
                  : isOpening
                    ? { opacity: 0, y: -70 }
                    : { opacity: 1, y: 0 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.32,
                delay: reduceMotion
                  ? 0
                  : isReturning
                    ? TABLE_MOTION.headerReturnDelayS
                    : 0,
                ease: TABLE_MOTION.ease,
              }}
              className="relative z-0 flex flex-col items-center px-4 desk:col-start-1 desk:row-start-1 desk:items-start desk:self-end desk:px-0 desk:text-left"
            >
              <SectionLabel on="dark">Tablas</SectionLabel>

              <div className="mt-5 short:mt-3 snug:mt-2 desk:mt-6 desklow:mt-3">
                <ModeSwitch
                  label="Tipo de tabla"
                  options={modeOptions}
                  value={mode}
                  onChange={handleModeChange}
                  layoutId="tables-mode-indicator"
                  disabled={isBusy}
                />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={mode}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reduceMotion ? 0.15 : 0.22, ease: "easeOut" }}
                  className="section-subtitle mx-auto mt-3 px-4 short:mt-1.5 short:text-xs snug:mt-1.5 desk:mx-0 desk:mt-4 desk:min-h-12 desk:px-0"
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
              leavingPieces={openingPieces}
              returnMode={returnMode}
              hiddenReturnPieces={cancelFlight?.pieces ?? null}
              draftFilled={Object.fromEntries(
                Object.entries(tableDrafts).map(([pieces, draft]) => [Number(pieces), draft.filled]),
              )}
              imageLoading={isNear ? "eager" : "lazy"}
            />
          </motion.div>
        )}
      </div>
      {cancelFlight && !reduceMotion && (
        <TableReturnOverlay
          flight={cancelFlight}
          // Se prepara casi invisible y releva a la original cuando esta se desmonta.
          isWaiting={selectedPieces !== null}
          onComplete={() => setCancelFlight(null)}
        />
      )}
    </LayoutGroup>
  );
}

function TableReturnOverlay({
  flight,
  isWaiting,
  onComplete,
}: {
  flight: TableReturnFlight;
  isWaiting: boolean;
  onComplete: () => void;
}) {
  const { origin, target } = flight;
  const startWidth = origin.height;
  const startHeight = origin.width;
  const image = sushiTables.find((table) => table.pieces === flight.pieces)?.emptyImage;

  if (!image) return null;

  return (
    <motion.div
      initial={{
        left: origin.x - startWidth / 2,
        top: origin.y - startHeight / 2,
        width: startWidth,
        height: startHeight,
        rotate: 90,
      }}
      animate={
        target && {
          left: target.x - target.width / 2,
          top: target.y - target.height / 2,
          width: target.width,
          height: target.height,
          rotate: 0,
        }
      }
      transition={{
        duration: TABLE_MOTION.cancelMorphS,
        ease: TABLE_MOTION.ease,
      }}
      onAnimationComplete={onComplete}
      aria-hidden="true"
      className="pointer-events-none fixed z-[80] overflow-hidden rounded-xl shadow-xl shadow-black/40"
      style={{ transformOrigin: "center center", opacity: isWaiting ? 0.01 : 1 }}
    >
      <TableBoard
        pieces={flight.pieces}
        image={image}
        filled={flight.filled}
        loading="eager"
      />
    </motion.div>
  );
}
