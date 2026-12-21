"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SushiTable } from "@/data/tables";
import {
  FlyingPieceLayer,
  type FlightPoint,
  type PieceFlight,
  type RisingPiece,
} from "./FlyingPieceLayer";
import {
  RollsPicker,
  type RollsPickerHandle,
  type RollSourcePose,
} from "./RollsPicker";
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

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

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
  const [flights, setFlights] = useState<PieceFlight[]>([]);
  const [risingPieces, setRisingPieces] = useState<RisingPiece[]>([]);
  const [closingAction, setClosingAction] = useState<"confirm" | "cancel" | null>(null);
  const isClosing = closingAction !== null;

  // Ref espejo para calcular el próximo lugar libre aunque lleguen varios
  // toques seguidos antes de que React vuelva a renderizar.
  const assemblyRef = useRef(assembly);
  const boardRef = useRef<HTMLDivElement>(null);
  const rollsRef = useRef<RollsPickerHandle>(null);
  const flightIdRef = useRef(0);

  const filledCount = Object.keys(assembly).length;
  const isComplete = filledCount === table.pieces;
  // Si la última pieza todavía está viajando, esperamos a que aterrice.
  const canConfirm = isComplete && flights.length === 0;

  const inFlightSlots = useMemo(
    () =>
      new Set(
        flights
          .filter((flight) => flight.kind === "add")
          .map((flight) => flight.slot),
      ),
    [flights],
  );

  function commitAssembly(next: Record<number, string>) {
    assemblyRef.current = next;
    setAssembly(next);
  }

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

  // Mide un lugar de la tabla en pantalla. El tablero está rotado 90° y cada
  // pieza suma su propio jitter.
  function measureSlotPose(anchor: SVGGElement): FlightPoint | undefined {
    const rect = anchor.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return undefined;

    const jitter = Number(anchor.getAttribute("data-slot-jitter") ?? 0);
    const rotation = 90 + jitter;
    const radians = (rotation * Math.PI) / 180;
    const bboxFactor =
      Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians));
    if (bboxFactor === 0) return undefined;

    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      size: rect.width / bboxFactor,
      rotation,
    };
  }

  function getSlotAnchor(slot: number) {
    return (
      boardRef.current?.querySelector<SVGGElement>(
        `[data-slot-anchor="${slot}"]`,
      ) ?? null
    );
  }

  function handleAdd(rollName: string, source?: RollSourcePose) {
    if (isClosing) return;

    const previous = assemblyRef.current;
    if (Object.keys(previous).length >= table.pieces) return;
    const usedSlots = new Set(Object.keys(previous).map(Number));
    let slot = 0;
    while (usedSlots.has(slot)) slot += 1;
    if (slot >= table.pieces) return;

    commitAssembly({ ...previous, [slot]: rollName });

    if (reduceMotion || !source) return;

    const anchor = getSlotAnchor(slot);
    const image = rollImages[rollName];
    if (!anchor || !image) return;
    const target = measureSlotPose(anchor);
    if (!target) return;

    flightIdRef.current += 1;
    const flight: PieceFlight = {
      id: flightIdRef.current,
      kind: "add",
      slot,
      image,
      from: {
        x: source.centerX,
        y: source.centerY,
        size: source.side,
        rotation: source.rotation,
      },
      to: target,
    };
    setFlights((current) => [...current, flight]);
  }

  function handleRemove(rollName: string) {
    if (isClosing) return;

    const previous = assemblyRef.current;
    let lastSlot = -1;
    for (const [slot, name] of Object.entries(previous)) {
      if (name === rollName) {
        lastSlot = Math.max(lastSlot, Number(slot));
      }
    }
    if (lastSlot < 0) return;

    const incoming = flights.find(
      (flight) => flight.kind === "add" && flight.slot === lastSlot,
    );
    const image = rollImages[rollName];
    const fromAnchor = !reduceMotion && !incoming ? getSlotAnchor(lastSlot) : null;
    const from = fromAnchor ? measureSlotPose(fromAnchor) : undefined;
    const rollPose =
      !reduceMotion && !incoming
        ? rollsRef.current?.getRollPose(rollName)
        : undefined;

    const next = { ...previous };
    delete next[lastSlot];
    commitAssembly(next);

    // Si esa pieza todavía estaba llegando desde el carrusel, cancelamos su
    // vuelo: nunca llegó a la tabla, así que no hay nada que devolver.
    if (incoming) {
      setFlights((current) =>
        current.filter((flight) => flight.id !== incoming.id),
      );
      return;
    }

    if (from && rollPose && image) {
      flightIdRef.current += 1;
      const flight: PieceFlight = {
        id: flightIdRef.current,
        kind: "remove",
        slot: lastSlot,
        image,
        from,
        to: {
          x: rollPose.centerX,
          y: rollPose.centerY,
          size: rollPose.side,
          rotation: rollPose.rotation,
        },
      };
      setFlights((current) => [...current, flight]);
    }
  }

  function handleFlightComplete(id: number) {
    setFlights((current) => current.filter((flight) => flight.id !== id));
  }

  function handleRiseComplete(id: number) {
    setRisingPieces((current) =>
      current.filter((piece) => piece.id !== id),
    );
  }

  function handleConfirm() {
    if (!canConfirm || isClosing) return;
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

    const previous = assemblyRef.current;

    if (!reduceMotion) {
      const incomingAddSlots = new Set(
        flights
          .filter((flight) => flight.kind === "add")
          .map((flight) => flight.slot),
      );

      const anchors = new Map<number, SVGGElement>();
      boardRef.current
        ?.querySelectorAll<SVGGElement>("[data-slot-anchor]")
        .forEach((anchor) => {
          anchors.set(
            Number(anchor.getAttribute("data-slot-anchor")),
            anchor,
          );
        });

      const newRisers: RisingPiece[] = [];
      for (const [slotKey, rollName] of Object.entries(previous)) {
        const slot = Number(slotKey);
        // Las piezas que todavía venían en camino se cancelan abajo.
        if (incomingAddSlots.has(slot)) continue;

        const anchor = anchors.get(slot);
        const image = rollImages[rollName];
        if (!anchor || !image) continue;
        const from = measureSlotPose(anchor);
        if (!from) continue;

        const seed = slot + table.pieces * 13;
        const drift = (pseudoRandom(seed) - 0.5) * 56;
        const spin = (pseudoRandom(seed + 7) - 0.5) * 36;
        const delay = pseudoRandom(seed + 19) * 0.07;
        const travel = from.y + from.size + 40;
        const duration = Math.min(0.72, 0.42 + travel / 1800);

        flightIdRef.current += 1;
        newRisers.push({
          id: flightIdRef.current,
          image,
          from,
          to: {
            x: from.x + drift,
            y: -(from.size + 40),
            size: from.size * 0.72,
            rotation: from.rotation + spin,
          },
          delay,
          duration,
        });
      }

      if (newRisers.length > 0) {
        setRisingPieces((current) => [...current, ...newRisers]);
      }
    }

    // Vaciar también guarda la tabla vacía: si después se cancela, no vuelve la versión llena.
    commitAssembly({});
    // Cancelamos las llegadas pendientes; las piezas que ya volvían al carrusel siguen su camino.
    setFlights((current) =>
      current.filter((flight) => flight.kind === "remove"),
    );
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
        className="title-sticker title-sticker-light px-4 text-3xl sm:text-4xl"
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
              ref={boardRef}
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
                inFlight={inFlightSlots}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* El contador y la confirmación comparten una sola línea para no
          sumar otro botón grande debajo de la tabla. */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={isClosing ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : isClosing ? 0.18 : 0.4,
          delay: reduceMotion ? 0 : isClosing ? 0 : 0.35,
          ease: EASE,
        }}
        className="mt-4 flex min-h-11 items-center justify-center gap-2 font-display text-3xl leading-none text-white"
      >
        <span className="flex items-baseline gap-1">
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
        </span>

        <AnimatePresence initial={false}>
          {canConfirm && !isClosing && (
            <motion.button
              key="confirmar"
              type="button"
              onClick={handleConfirm}
              aria-label="Confirmar tabla y agregarla al pedido"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="button-pill cursor-pointer px-3 py-2 text-base disabled:cursor-default"
            >
              <span aria-hidden="true">✓</span> Listo
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-3 flex min-h-8 flex-wrap items-center justify-center gap-3">
        <motion.button
          type="button"
          onClick={handleCancel}
          disabled={isClosing}
          animate={{ opacity: isClosing ? 0 : 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
          className="cursor-pointer font-sans text-sm font-bold text-white/85 underline decoration-white/50 underline-offset-4 disabled:cursor-default"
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
              className="cursor-pointer font-sans text-sm font-bold text-white/85 underline decoration-white/50 underline-offset-4"
            >
              Vaciar tabla
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <RollsPicker
        ref={rollsRef}
        counts={counts}
        canAdd={filledCount < table.pieces}
        isClosing={isClosing}
        enterDelay={0.75}
        onAdd={handleAdd}
        onRemove={handleRemove}
      />

      <FlyingPieceLayer
        flights={flights}
        risingPieces={risingPieces}
        onFlightComplete={handleFlightComplete}
        onRiseComplete={handleRiseComplete}
      />
    </div>
  );
}
