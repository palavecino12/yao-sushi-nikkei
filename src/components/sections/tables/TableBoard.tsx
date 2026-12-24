"use client";

import Image from "next/image";
import { memo } from "react";

type TableBoardProps = {
  pieces: number; // cantidad de contornos a dibujar
  image: string; // foto de la tabla vacía
  filled?: Record<number, string>; // índice de lugar -> imagen del roll
  inFlight?: ReadonlySet<number>; // lugares cuya pieza todavía está viajando
  loading?: "eager" | "lazy";
};

export const BOARD_IMAGE_SIZES = "(min-width: 1024px) 260px, 62vw";

type BoardArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Grid = {
  columns: number;
  rows: number;
};

type Slot = {
  cx: number;
  cy: number;
  cellWidth: number;
  cellHeight: number;
  row: number;
  column: number;
};

type ShapeName = "maki" | "rollo" | "gunkan" | "tamago";

type ShapeDef = {
  width: number;
  height: number;
  path: string;
};

/** Rectángulo redondeado centrado en (0, 0). */
function roundedRectPath(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  return [
    `M ${x + r} ${y}`,
    `H ${x + width - r}`,
    `A ${r} ${r} 0 0 1 ${x + width} ${y + r}`,
    `V ${y + height - r}`,
    `A ${r} ${r} 0 0 1 ${x + width - r} ${y + height}`,
    `H ${x + r}`,
    `A ${r} ${r} 0 0 1 ${x} ${y + height - r}`,
    `V ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
    "Z",
  ].join(" ");
}

// Siluetas aproximadas a las piezas de las tablas llenas. Todas están centradas
// en (0, 0) y se escalan según la celda que les toca.
const SHAPES: Record<ShapeName, ShapeDef> = {
  // Maki: círculo levemente irregular, como un corte de rollo.
  maki: {
    width: 92,
    height: 88,
    path: "M -32 -39 C -16 -45 18 -45 34 -36 C 44 -24 46 -4 42 15 C 37 31 23 41 7 42 C -10 43 -27 38 -37 26 C -45 15 -46 -7 -41 -24 C -38 -34 -36 -37 -32 -39 Z",
  },
  // Rollo cortado: cuadrado redondeado un poco más ancho que alto.
  rollo: {
    width: 82,
    height: 76,
    path: roundedRectPath(82, 76, 22),
  },
  // Gunkan: forma de barquito, más ancha arriba y con la base redondeada.
  gunkan: {
    width: 82,
    height: 66,
    path: "M -34 -26 C -22 -33 22 -33 34 -26 C 41 -14 40 12 31 24 C 18 33 -18 33 -31 24 C -40 12 -41 -14 -34 -26 Z",
  },
  // Tamago: bloque más rectangular y chico.
  tamago: {
    width: 74,
    height: 54,
    path: roundedRectPath(74, 54, 14),
  },
};

// Área que ocupa cada tabla dentro de las imágenes de 1024 x 1024.
const NARROW_BOARD: BoardArea = { x: 315, y: 107, width: 394, height: 813 };
const WIDE_BOARD: BoardArea = { x: 251, y: 108, width: 521, height: 813 };

// Escala de las piezas de sushi agregadas respecto de la celda.
// 1 = ocupa toda la celda; más de 1 las agranda.
const FILLED_PIECE_SCALE = 1.9;

// Grillas que aprovechan el tablero real de cada tabla de la carta.
const PRESET_GRIDS: Record<number, Grid> = {
  15: { columns: 3, rows: 5 },
  30: { columns: 5, rows: 6 },
  45: { columns: 5, rows: 9 },
  60: { columns: 6, rows: 10 },
};

// Para la tabla de 100 se reparten las piezas en 11 filas apretadas, con una
// fila de 10 en el medio para que no quede una pieza sola al final.
const ROW_DISTRIBUTIONS: Record<number, number[]> = {
  100: [9, 9, 9, 9, 9, 10, 9, 9, 9, 9, 9],
};

function getGrid(pieces: number, board: BoardArea): Grid {
  const preset = PRESET_GRIDS[pieces];
  if (preset) return preset;

  // Para cualquier otra cantidad se busca una grilla proporcionada al tablero.
  const aspect = board.width / board.height;
  const columns = Math.max(1, Math.round(Math.sqrt(pieces * aspect)));
  return { columns, rows: Math.ceil(pieces / columns) };
}

function getSlots(pieces: number, board: BoardArea): Slot[] {
  const distribution = ROW_DISTRIBUTIONS[pieces];
  const { columns, rows } = distribution
    ? { columns: Math.max(...distribution), rows: distribution.length }
    : getGrid(pieces, board);
  // Las tablas llenas (como la de 100) aprovechan casi todo el tablero.
  const dense = pieces >= 100;
  const paddingX = board.width * (dense ? 0.012 : 0.03);
  const paddingY = board.height * (dense ? 0.01 : 0.015);
  const usableWidth = board.width - paddingX * 2;
  const cellHeight = (board.height - paddingY * 2) / rows;

  const slots: Slot[] = [];
  let remaining = pieces;

  for (let row = 0; row < rows && remaining > 0; row++) {
    const rowCount = Math.min(distribution ? distribution[row] : columns, remaining);
    // Cada fila se reparte en todo el ancho; la de 10 usa piezas apenas más angostas.
    const cellWidth = usableWidth / rowCount;
    // Un leve desfase alternado para que las filas no queden perfectamente alineadas.
    const rowShift = distribution
      ? (row % 2 === 0 ? 1 : -1) * board.width * 0.008
      : 0;
    const rowWidth = rowCount * cellWidth;
    const startX = board.x + (board.width - rowWidth) / 2 + cellWidth / 2 + rowShift;
    const cy = board.y + paddingY + cellHeight * (row + 0.5);

    for (let column = 0; column < rowCount; column++) {
      slots.push({
        cx: startX + column * cellWidth,
        cy,
        cellWidth,
        cellHeight,
        row,
        column,
      });
    }

    remaining -= rowCount;
  }

  return slots;
}

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

// Mezcla las formas redondeadas para que no queden piezas finitas ni
// demasiado repetidas entre filas y columnas.
function getShapeName(pieces: number, slot: Slot): ShapeName {
  const palettes: ShapeName[][] = [
    ["maki", "rollo", "maki", "gunkan", "tamago"],
    ["rollo", "maki", "rollo", "maki", "gunkan"],
    ["maki", "gunkan", "rollo", "maki", "tamago"],
  ];
  const palette = palettes[(slot.row + pieces) % palettes.length];
  return palette[(slot.column * 2 + slot.row + pieces) % palette.length];
}

/**
 * Busca la orientación de la silueta de pieza que mejor aprovecha la celda.
 * En grillas altas y angostas (como la de 100) conviene girarla 90° para que
 * ocupe más alto y las filas queden más apretadas.
 */
function fitShape(
  shape: ShapeDef,
  cellWidth: number,
  cellHeight: number,
  dense: boolean,
) {
  const maxWidth = cellWidth * (dense ? 0.98 : 0.92);
  const maxHeight = cellHeight * (dense ? 0.94 : 0.86);
  const uprightScale = Math.min(maxWidth / shape.width, maxHeight / shape.height);
  const sidewaysScale = Math.min(maxWidth / shape.height, maxHeight / shape.width);
  const isSideways = sidewaysScale > uprightScale * 1.03;

  return {
    isSideways,
    scale: isSideways ? sidewaysScale : uprightScale,
  };
}

/**
 * Tabla vacía con las siluetas de pieza dibujadas como contornos punteados.
 * Recibe la cantidad de piezas y dibuja exactamente esa cantidad de lugares,
 * con formas variadas según la fila y la posición. Los lugares que están en
 * `filled` se dibujan con la foto del roll correspondiente.
 */
export const TableBoard = memo(function TableBoard({
  pieces,
  image,
  filled,
  inFlight,
  loading = "eager",
}: TableBoardProps) {
  const total = Math.max(0, Math.floor(pieces));
  const board = total > 0 && total <= 15 ? NARROW_BOARD : WIDE_BOARD;
  const dense = total >= 100;
  const slots = getSlots(total, board);

  return (
    <>
      <Image
        src={image}
        alt={`Tabla vacía de ${total} piezas`}
        fill
        sizes={BOARD_IMAGE_SIZES}
        loading={loading}
        // Si ya está descargada, se pinta en el mismo frame en que se monta.
        decoding="sync"
        draggable={false}
        className="pointer-events-none scale-[1.26] object-cover"
      />
      <svg
        viewBox="0 0 1024 1024"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.26] text-blush"
      >
        {slots.map((slot, index) => {
          const shapeName = getShapeName(total, slot);
          const shape = SHAPES[shapeName];

          const { isSideways, scale } = fitShape(
            shape,
            slot.cellWidth,
            slot.cellHeight,
            dense,
          );
          // Un leve giro aleatorio para que la tabla no se vea mecánica.
          const jitter = (pseudoRandom(total * 97 + slot.row * 31 + slot.column * 17) - 0.5) * 10;
          // La pieza agregada se muestra completa y derecha, sin recortarla
          // con la silueta. Es un poco más grande que el contorno vacío.
          const imageSize =
            Math.min(slot.cellWidth, slot.cellHeight) * FILLED_PIECE_SCALE;
          const rollImage = filled?.[index];
          const isFlying = inFlight?.has(index) ?? false;

          return (
            // Este grupo es también la referencia para medir en pantalla el
            // destino de la pieza que viaja desde el carrusel. El rectángulo
            // invisible fija el tamaño real de la pieza (aunque el lugar esté
            // vacío) y viaja con la misma rotación que la imagen final.
            <g
              key={index}
              data-slot-anchor={index}
              data-slot-jitter={jitter}
              transform={`translate(${slot.cx} ${slot.cy}) rotate(${jitter})`}
            >
              <rect
                x={-imageSize / 2}
                y={-imageSize / 2}
                width={imageSize}
                height={imageSize}
                fill="none"
                pointerEvents="none"
              />

              {rollImage && !isFlying ? (
                <image
                  href={rollImage}
                  x={-imageSize / 2}
                  y={-imageSize / 2}
                  width={imageSize}
                  height={imageSize}
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <g transform={`rotate(${isSideways ? 90 : 0}) scale(${scale})`}>
                  <path
                    d={shape.path}
                    fill="currentColor"
                    fillOpacity={0.06}
                    stroke="currentColor"
                    strokeOpacity={0.85}
                    strokeWidth={4.5 / scale}
                    strokeDasharray={`${8 / scale} ${10 / scale}`}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </>
  );
});
