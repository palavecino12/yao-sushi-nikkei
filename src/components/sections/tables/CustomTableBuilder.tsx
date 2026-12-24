"use client";

import { motion, useReducedMotion } from "motion/react";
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
import { FlyingTable, type TableFlight } from "./FlyingTable";
import { TableBoard } from "./TableBoard";
import { TABLE_MOTION, TABLE_TIMERS } from "./tableMotion";

type CustomTableBuilderProps = {
  table: SushiTable;
  initialAssembly: Record<number, string>; // índice de lugar -> nombre del roll
  rollImages: Record<string, string>;
  initialFilled?: Record<number, string>; // imágenes ya cargadas del borrador
  onConfirm: (
    assembly: Record<number, string>,
    filled: Record<number, string>, // índice de lugar -> imagen del roll
  ) => void;
  /** Avisa al tocar "Volver", para preparar la copia que vuelve al carrusel. */
  onCancelStart: (
    origin: TableReturnOrigin,
    filled: Record<number, string>,
  ) => void;
  onCancel: (
    origin?: TableReturnOrigin,
    filled?: Record<number, string>,
    assembly?: Record<number, string>,
  ) => void;
};

export type TableReturnOrigin = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const BOARD_WIDTH = "var(--board-w, min(86vw, 24rem, 44svh))";

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function CustomTableBuilder({
  table,
  initialAssembly,
  rollImages,
  initialFilled = {},
  onConfirm,
  onCancelStart,
  onCancel,
}: CustomTableBuilderProps) {
  const reduceMotion = useReducedMotion();
  const [assembly, setAssembly] = useState<Record<number, string>>(initialAssembly);
  const [flights, setFlights] = useState<PieceFlight[]>([]);
  // Imagen ya descargada de cada roll (la del carrusel). La usan el vuelo, la
  // tabla y el carrito, así ninguno espera una descarga nueva.
  // Al retomar una tabla se recupera la del borrador: no se vuelve al original,
  // que no está descargado y dejaría la pieza invisible mientras llega.
  const [pieceImages, setPieceImages] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(initialFilled).map(([slot, image]) => [
        initialAssembly[Number(slot)],
        image,
      ]),
    ),
  );
  const [risingPieces, setRisingPieces] = useState<RisingPiece[]>([]);
  const [closingAction, setClosingAction] = useState<"confirm" | "cancel" | null>(null);
  const [tableFlight, setTableFlight] = useState<TableFlight | null>(null);
  const isClosing = closingAction !== null;

  // Ref espejo para calcular el próximo lugar libre aunque lleguen varios
  // toques seguidos antes de que React vuelva a renderizar.
  const assemblyRef = useRef(assembly);
  const boardRef = useRef<HTMLDivElement>(null);
  const cancelOriginRef = useRef<TableReturnOrigin | undefined>(undefined);
  const rollsRef = useRef<RollsPickerHandle>(null);
  const flightIdRef = useRef(0);
  // Etapa del cierre al sumar: girar la tabla, volar al carrito o terminar.
  const stageRef = useRef<"idle" | "turning" | "flying">("idle");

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
          pieceImages[rollName] ?? rollImages[rollName],
        ]),
      ) as Record<number, string>,
    [assembly, pieceImages, rollImages],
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
    const loaded = source?.src;
    if (loaded) {
      setPieceImages((current) => ({ ...current, [rollName]: loaded }));
    }

    if (reduceMotion || !source) return;

    const anchor = getSlotAnchor(slot);
    const image = rollImages[rollName];
    if (!anchor || !image) return;
    // El lugar existe en el DOM aunque esté vacío: se puede medir en el acto.
    const target = measureSlotPose(anchor);
    if (!target) return;

    flightIdRef.current += 1;
    const flight: PieceFlight = {
      id: flightIdRef.current,
      kind: "add",
      slot,
      image: loaded ?? image,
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
    const image = pieceImages[rollName] ?? rollImages[rollName];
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
      onConfirm(assembly, filledImages);
      return;
    }
    // La copia que vuela se monta ya, oculta, donde la tabla quedará vertical.
    const board = boardRef.current?.getBoundingClientRect();
    const target = document
      .querySelector<HTMLElement>("[data-cart-target]")
      ?.getBoundingClientRect();
    if (board && target && board.width > 0 && board.height > 0) {
      flightIdRef.current += 1;
      setTableFlight({
        id: flightIdRef.current,
        pieces: table.pieces,
        image: table.emptyImage,
        filled: filledImages,
        from: {
          x: board.left + board.width / 2,
          y: board.top + board.height / 2,
          width: board.height,
          height: board.width,
        },
        to: {
          x: target.left + target.width / 2,
          y: target.top + target.height / 2,
        },
        paused: true,
      });
    }
    setClosingAction("confirm");
  }

  // La tabla termina de ponerse vertical: recién ahí sale volando al carrito.
  function handleBoardAnimationComplete() {
    if (reduceMotion || closingAction !== "confirm") return;
    if (stageRef.current !== "turning") return;
    stageRef.current = "flying";

    const board = boardRef.current;
    const target = document.querySelector<HTMLElement>("[data-cart-target]");
    if (!board || !target) {
      onConfirm(assemblyRef.current, filledImages);
      return;
    }

    const boardRect = board.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (boardRect.width <= 0 || boardRect.height <= 0) {
      onConfirm(assemblyRef.current, filledImages);
      return;
    }

    // Mismo id que la copia preparada: no se vuelve a montar, solo arranca.
    setTableFlight((prepared) => ({
      id: prepared?.id ?? ++flightIdRef.current,
      pieces: table.pieces,
      image: table.emptyImage,
      filled: filledImages,
      from: {
        x: boardRect.left + boardRect.width / 2,
        y: boardRect.top + boardRect.height / 2,
        width: boardRect.width,
        height: boardRect.height,
      },
      to: {
        x: targetRect.left + targetRect.width / 2,
        y: targetRect.top + targetRect.height / 2,
      },
    }));
  }

  function handleTableFlightComplete() {
    setTableFlight(null);
    stageRef.current = "idle";
    onConfirm(assemblyRef.current, filledImages);
  }

  function handleCancel() {
    if (isClosing) return;
    const rect = boardRef.current?.getBoundingClientRect();
    const origin = rect
      ? {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width,
          height: rect.height,
        }
      : undefined;
    cancelOriginRef.current = origin;
    if (origin && !reduceMotion) onCancelStart(origin, filledImages);
    if (reduceMotion) {
      onCancel(origin, filledImages, assemblyRef.current);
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
        const image = pieceImages[rollName] ?? rollImages[rollName];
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
  }

  // El cancelar tiene una salida corta: a los 150 ms se desvanece la UI y
  // vuelve el carrusel. La tabla queda visible para el morph compartido de
  // retorno. Al confirmar, en cambio, esperamos a que gire, vuele y aterrice.
  useEffect(() => {
    if (closingAction !== "cancel") return;

    const timer = window.setTimeout(
      () => onCancel(cancelOriginRef.current, filledImages, assemblyRef.current),
      reduceMotion ? 0 : TABLE_TIMERS.cancelExitMs,
    );

    return () => window.clearTimeout(timer);
  }, [closingAction, filledImages, onCancel, reduceMotion]);

  // Arranca la etapa de giro apenas se confirma con animación activa.
  useEffect(() => {
    if (closingAction === "confirm" && !reduceMotion) {
      stageRef.current = "turning";
    }
  }, [closingAction, reduceMotion]);

  const tableDuration = reduceMotion ? 0 : TABLE_MOTION.openBoardS;

  return (
    <div className="flex w-full flex-col items-center desk:grid desk:max-w-[84rem] desk:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] desk:grid-rows-[auto_auto_auto] desk:content-center desk:gap-x-8 desk:px-8 desk:[--board-w:min(42vw,38rem,56svh)]">
      <motion.h2
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={
          isClosing ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }
        }
        transition={{
          duration: reduceMotion
            ? 0
            : isClosing
              ? TABLE_MOTION.cancelExitS
              : 0.35,
          delay: reduceMotion ? 0 : isClosing ? 0 : 0.25,
          ease: TABLE_MOTION.ease,
        }}
        className="title-sticker title-sticker-light px-4 text-3xl sm:text-4xl desk:col-start-1 desk:row-start-1 desk:self-end desk:justify-self-center desk:text-5xl"
      >
        Armá tu tabla
      </motion.h2>

      <div className="relative mt-4 flex w-full justify-center short:mt-2 desk:col-start-2 desk:row-span-2 desk:row-start-1 desk:mt-0 desk:self-center">
        <div
          className="relative"
          style={{
            width: BOARD_WIDTH,
            height: `calc(${BOARD_WIDTH} * ${verticalAspect})`,
          }}
        >
          {/* La tabla vertical entra rotada 90°; al sumar vuelve a ponerse vertical en el lugar. */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Cuando arranca el vuelo se desmonta el original: la única tabla que
                queda en pantalla es el clon que viaja hasta la bolsa. */}
            {(!tableFlight || tableFlight.paused) && (
              <motion.div
                ref={boardRef}
                layoutId={`custom-table-${table.pieces}`}
                initial={reduceMotion ? false : { rotate: 0, scale: 0.96 }}
                animate={
                  closingAction === "confirm"
                    ? { rotate: 0, scale: 1, opacity: 1 }
                    : { rotate: 90, scale: 1, opacity: 1 }
                }
                transition={{
                  duration: reduceMotion
                    ? 0
                    : closingAction === "confirm"
                      ? TABLE_MOTION.confirmTurnS
                      : tableDuration,
                  ease: TABLE_MOTION.ease,
                }}
                onAnimationComplete={handleBoardAnimationComplete}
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
            )}
          </div>
        </div>
      </div>

      {/* Un solo botón que cuenta el avance: se va llenando y al completar suma la tabla. */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={isClosing ? { opacity: 0, y: 18 } : { opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion
            ? 0
            : isClosing
              ? TABLE_MOTION.cancelExitS
              : 0.4,
          delay: reduceMotion ? 0 : isClosing ? 0 : 0.35,
          ease: TABLE_MOTION.ease,
        }}
        className="mt-4 flex w-full max-w-sm flex-col items-center gap-2.5 px-4 short:mt-2 short:gap-2 desk:col-start-1 desk:row-start-2 desk:mt-6 desk:self-start desk:justify-self-center"
      >
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm || isClosing}
          className="relative flex min-h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-ink bg-vino px-3 font-display text-xl leading-tight text-white shadow-[3px_3px_0_0_var(--color-ink)] transition-transform enabled:active:translate-y-0.5 disabled:cursor-default motion-reduce:transition-none"
        >
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${filledCount / table.pieces})` }}
            className={`absolute inset-0 origin-left transition-transform duration-300 motion-reduce:transition-none ${
              isComplete ? "bg-blush" : "bg-sol"
            }`}
          />
          <span className={`relative ${isComplete ? "text-bordo" : ""}`}>
            {isComplete
              ? "Sumar al pedido"
              : `Llevás ${filledCount} de ${table.pieces} piezas`}
          </span>
        </button>

        <div className="flex min-h-9 items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isClosing}
            className="builder-chip"
          >
            ← Volver
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={isClosing || filledCount === 0}
            aria-label="Vaciar la tabla y quitar todas las piezas"
            className="builder-chip"
          >
            Vaciar tabla
          </button>
        </div>
      </motion.div>

      <div className="contents desk:col-span-2 desk:row-start-3 desk:block desk:w-full desk:min-w-0">
      <RollsPicker
        ref={rollsRef}
        counts={counts}
        canAdd={filledCount < table.pieces}
        isClosing={isClosing}
        enterDelay={0.75}
        onAdd={handleAdd}
        onRemove={handleRemove}
      />
      </div>

      <FlyingPieceLayer
        flights={flights}
        risingPieces={risingPieces}
        onFlightComplete={handleFlightComplete}
        onRiseComplete={handleRiseComplete}
      />

      <FlyingTable flight={tableFlight} onComplete={handleTableFlightComplete} />
    </div>
  );
}
