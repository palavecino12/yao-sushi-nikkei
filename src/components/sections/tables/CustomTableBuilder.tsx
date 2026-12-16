"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { SushiTable } from "@/data/tables";
import { RollsPicker } from "./RollsPicker";
import { TableBoard } from "./TableBoard";

type CustomTableBuilderProps = {
  table: SushiTable;
  initialAssembly: Record<number, string>; // índice de lugar -> nombre del roll
  rollImages: Record<string, string>;
  onConfirm: (assembly: Record<number, string>) => void;
  onCancel: () => void;
  onClear: () => void;
};

const BOARD_WIDTH = "min(86vw, 24rem)";
const EASE = [0.22, 1, 0.36, 1] as const;

export function CustomTableBuilder({
  table,
  initialAssembly,
  rollImages,
  onConfirm,
  onCancel,
  onClear,
}: CustomTableBuilderProps) {
  const reduceMotion = useReducedMotion();
  const [assembly, setAssembly] = useState<Record<number, string>>(initialAssembly);
  const [closingAction, setClosingAction] = useState<"confirm" | "cancel" | null>(null);
  const isClosing = closingAction !== null;

  const filledCount = Object.keys(assembly).length;
  const isComplete = filledCount === table.pieces;

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const rollName of Object.values(assembly)) {
      result[rollName] = (result[rollName] ?? 0) + 1;
    }
    return result;
  }, [assembly]);

  const filledImages = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(assembly).map(([slot, rollName]) => [
          Number(slot),
          rollImages[rollName],
        ]),
      ) as Record<number, string>,
    [assembly, rollImages],
  );

  const verticalAspect = table.pieces === 15 ? 0.48 : 0.63;

  function handleAdd(rollName: string) {
    if (isClosing || filledCount >= table.pieces) return;

    setAssembly((previous) => {
      const usedSlots = new Set(Object.keys(previous).map(Number));
      let slot = 0;
      while (usedSlots.has(slot)) slot += 1;
      if (slot >= table.pieces) return previous;
      return { ...previous, [slot]: rollName };
    });
  }

  function handleRemove(rollName: string) {
    if (isClosing) return;

    setAssembly((previous) => {
      let lastSlot = -1;
      for (const [slot, name] of Object.entries(previous)) {
        if (name === rollName) {
          lastSlot = Math.max(lastSlot, Number(slot));
        }
      }
      if (lastSlot < 0) return previous;

      const next = { ...previous };
      delete next[lastSlot];
      return next;
    });
  }

  function handleConfirm() {
    if (!isComplete || isClosing) return;
    if (reduceMotion) {
      onConfirm(assembly);
      return;
    }
    setClosingAction("confirm");
  }

  function handleCancel() {
    if (isClosing) return;
    if (reduceMotion) {
      onCancel();
      return;
    }
    setClosingAction("cancel");
  }

  function handleClear() {
    if (isClosing) return;
    // Vaciar también guarda la tabla vacía: si después se cancela, no vuelve la versión llena.
    setAssembly({});
    onClear();
  }

  // La salida del armado (título, contador, botones y rolls) es corta.
  // Apenas termina, el carrusel toma la tabla y la hace rotar y bajar a la vez.
  useEffect(() => {
    if (closingAction === null) return;

    const timer = window.setTimeout(
      () => {
        if (closingAction === "confirm") {
          onConfirm(assembly);
        } else {
          onCancel();
        }
      },
      reduceMotion ? 0 : 180,
    );

    return () => window.clearTimeout(timer);
  }, [closingAction, assembly, onCancel, onConfirm, reduceMotion]);

  const tableDuration = reduceMotion ? 0 : 0.55;

  return (
    <div className="flex w-full flex-col items-center">
      <motion.h2
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={
          isClosing ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }
        }
        transition={{
          duration: reduceMotion ? 0 : isClosing ? 0.18 : 0.35,
          delay: reduceMotion ? 0 : isClosing ? 0 : 0.25,
          ease: EASE,
        }}
        className="title-sticker px-4 text-3xl sm:text-4xl"
      >
        Armá tu tabla
      </motion.h2>

      <div className="relative mt-4 flex w-full justify-center">
        <div
          className="relative"
          style={{
            width: BOARD_WIDTH,
            height: `calc(${BOARD_WIDTH} * ${verticalAspect})`,
          }}
        >
          {/* La tabla vertical rota 90° y sube hasta su lugar horizontal. */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              layoutId={`custom-table-${table.pieces}`}
              initial={reduceMotion ? false : { rotate: 0, scale: 0.96 }}
              animate={{ rotate: 90, scale: 1 }}
              transition={{
                duration: tableDuration,
                ease: EASE,
              }}
              style={{
                width: `calc(${BOARD_WIDTH} * ${verticalAspect})`,
                height: BOARD_WIDTH,
              }}
              className="relative shrink-0 overflow-hidden rounded-xl shadow-xl shadow-black/40"
            >
              <TableBoard
                pieces={table.pieces}
                image={table.emptyImage}
                filled={filledImages}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* El contador queda debajo de la tabla y centrado. */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={isClosing ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : isClosing ? 0.18 : 0.4,
          delay: reduceMotion ? 0 : isClosing ? 0 : 0.35,
          ease: EASE,
        }}
        className="mt-4 flex items-baseline justify-center gap-1 font-display text-3xl leading-none text-bordo"
      >
        <motion.span
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            delay: reduceMotion ? 0 : isClosing ? 0 : 0.65,
          }}
        >
          {filledCount}/
        </motion.span>
        <span>{table.pieces}</span>
        <span className="font-sans text-sm font-bold">piezas</span>
      </motion.div>

      <div className="mt-4 flex min-h-12 flex-wrap items-center justify-center gap-2">
        <motion.button
          type="button"
          onClick={handleCancel}
          disabled={isClosing}
          animate={{ opacity: isClosing ? 0 : 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
          className="button-outline cursor-pointer font-display text-lg disabled:cursor-default"
        >
          Cancelar
        </motion.button>

        <AnimatePresence initial={false}>
          {filledCount > 0 && !isClosing && (
            <motion.button
              key="vaciar"
              type="button"
              onClick={handleClear}
              aria-label="Vaciar la tabla y quitar todas las piezas"
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className="button-outline cursor-pointer font-display text-lg"
            >
              Vaciar tabla
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {isComplete && (
            <motion.button
              key="confirmar"
              type="button"
              onClick={handleConfirm}
              disabled={isClosing}
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: isClosing ? 0 : 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className="button-solid cursor-pointer font-display text-xl disabled:cursor-default"
            >
              Confirmar tabla
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <RollsPicker
        counts={counts}
        canAdd={filledCount < table.pieces}
        isClosing={isClosing}
        enterDelay={0.75}
        onAdd={handleAdd}
        onRemove={handleRemove}
      />
    </div>
  );
}
