import Image from "next/image";

type TableBoardProps = {
  pieces: number; // cantidad de contornos a dibujar
  image: string; // foto de la tabla vacía
};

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

type ShapeName = "nigiri" | "maki" | "rollo" | "gunkan" | "tamago";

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
  // Nigiri: cápsula alargada, con un extremo apenas más angosto.
  nigiri: {
    width: 100,
    height: 48,
    path: "M -47 -6 C -45 -17 -34 -23 -18 -23 C 0 -23 20 -22 36 -17 C 46 -14 50 -4 48 6 C 45 17 32 23 14 23 C -4 23 -26 23 -40 16 C -49 11 -51 2 -47 -6 Z",
  },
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

// Grillas que aprovechan el tablero real de cada tabla de la carta.
const PRESET_GRIDS: Record<number, Grid> = {
  15: { columns: 3, rows: 5 },
  30: { columns: 5, rows: 6 },
  45: { columns: 5, rows: 9 },
  60: { columns: 6, rows: 10 },
  100: { columns: 10, rows: 10 },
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
  const { columns, rows } = getGrid(pieces, board);
  const paddingX = board.width * 0.055;
  const paddingY = board.height * 0.035;
  const cellWidth = (board.width - paddingX * 2) / columns;
  const cellHeight = (board.height - paddingY * 2) / rows;

  const slots: Slot[] = [];
  let remaining = pieces;

  for (let row = 0; row < rows && remaining > 0; row++) {
    const rowCount = Math.min(columns, remaining);
    const rowWidth = rowCount * cellWidth;
    const startX = board.x + (board.width - rowWidth) / 2 + cellWidth / 2;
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

// Sigue una distribución parecida a las tablas llenas: arriba nigiris y
// después una mezcla de makis, rollos, gunkan y tamago.
function getShapeName(pieces: number, slot: Slot, rows: number): ShapeName {
  const isNigiriRow = slot.row === 0 || (rows >= 9 && slot.row === 1);
  if (isNigiriRow) return "nigiri";

  const palettes: ShapeName[][] = [
    ["maki", "rollo", "maki", "gunkan", "tamago"],
    ["rollo", "maki", "rollo", "maki", "gunkan"],
    ["maki", "gunkan", "rollo", "maki", "tamago"],
  ];
  const palette = palettes[(slot.row + pieces) % palettes.length];
  return palette[(slot.column * 2 + slot.row + pieces) % palette.length];
}

/**
 * Tabla vacía con los lugares de las piezas dibujados como contornos punteados.
 * Recibe la cantidad de piezas y dibuja exactamente esa cantidad de lugares,
 * con formas de pieza variadas según la fila y la posición.
 */
export function TableBoard({ pieces, image }: TableBoardProps) {
  const total = Math.max(0, Math.floor(pieces));
  const board = total > 0 && total <= 15 ? NARROW_BOARD : WIDE_BOARD;
  const grid = getGrid(total, board);
  const slots = getSlots(total, board);

  return (
    <>
      <Image
        src={image}
        alt={`Tabla vacía de ${total} piezas`}
        fill
        sizes="(min-width: 1024px) 260px, 62vw"
        draggable={false}
        className="scale-[1.26] object-cover"
      />
      <svg
        viewBox="0 0 1024 1024"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.26] text-blush"
      >
        {slots.map((slot, index) => {
          const shapeName = getShapeName(total, slot, grid.rows);
          const shape = SHAPES[shapeName];

          // Cada forma entra con aire en su celda sin deformarse.
          const maxWidth = slot.cellWidth * 0.78;
          const maxHeight = slot.cellHeight * 0.68;
          const scale = Math.min(maxWidth / shape.width, maxHeight / shape.height);
          const angle = (pseudoRandom(total * 97 + slot.row * 31 + slot.column * 17) - 0.5) * 14;

          return (
            <g
              key={index}
              transform={`translate(${slot.cx} ${slot.cy}) rotate(${angle}) scale(${scale})`}
            >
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
          );
        })}
      </svg>
    </>
  );
}
