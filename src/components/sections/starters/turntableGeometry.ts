/*
 * Geometría de la mesa giratoria de Entradas.
 *
 * La mesa y los platos son una sola pieza: la mesa rota alrededor de su
 * centro y los cinco platos, ubicados en un anillo sobre la superficie,
 * giran con ella. Cada paso del carrusel gira la mesa 72° para que el plato
 * siguiente llegue a la parte superior del anillo, que es el foco visual.
 *
 * El proyecto es principalmente mobile: la escena se ajusta primero para
 * celular (MOBILE_SCENE) y en escritorio (DESKTOP_SCENE) vuelve a una escala
 * más contenida para que la mesa y los platos no se vean gigantes.
 *
 * Todo sale del espacio real disponible:
 * - La mesa es más ancha que la pantalla: sale por los costados y se corta
 *   por el borde inferior.
 * - El plato protagonista se apoya cerca del borde superior de la mesa.
 * - El tamaño del plato se limita para que entre en la mesa y en el alto
 *   disponible, y para que los platos no se pisen entre sí al girar.
 */

type ScenePreset = {
  /** Radio de la mesa según el ancho del contenedor. */
  tableRadiusWidthRatio: number;
  /** Radio de la mesa según el alto del contenedor. */
  tableRadiusHeightRatio: number;
  /** Relación entre el diámetro del plato y el radio de la mesa. */
  plateToTableRadius: number;
  /** Escala de los platos que no están en el foco. */
  sideScale: number;
  /** Desplazamiento vertical de la mesa (positivo = más abajo). */
  tableOffsetY: number;
  /** Aire entre el borde superior de la mesa y el borde del plato activo. */
  plateEdgeMargin: number;
};

/** Valores actuales para celular / pantallas angostas. */
const MOBILE_SCENE: ScenePreset = {
  tableRadiusWidthRatio: 0.76,
  tableRadiusHeightRatio: 0.48,
  plateToTableRadius: 0.9,
  sideScale: 0.7,
  tableOffsetY: 40,
  plateEdgeMargin: -10,
};

/** Valores más contenidos para escritorio. */
const DESKTOP_SCENE: ScenePreset = {
  tableRadiusWidthRatio: 0.62,
  tableRadiusHeightRatio: 0.48,
  plateToTableRadius: 0.7,
  sideScale: 0.82,
  tableOffsetY: 0,
  plateEdgeMargin: 12,
};

/** Grados entre platos consecutivos sobre la mesa (5 platos = 360°). */
export const PLATE_ANGLE_STEP = 72;

/**
 * Alto de la ola que cuelga del header (`h-6 sm:h-10` en `SiteHeader`).
 * El título y la mesa bajan lo mismo para no quedar tapados por ella.
 */
export const HEADER_WAVE_TOP = 24;
export const HEADER_WAVE_TOP_SM = 40;

/** Separación entre el bloque de texto y la mesa cuando no se superponen. */
export const TEXT_GAP = 12;

/** Aire mínimo entre la base del plato activo y el borde inferior. */
const PLATE_BOTTOM_MARGIN = 16;

/** Aire mínimo entre el plato activo y los bloques de texto. */
const HEADER_CLEARANCE = 8;

export type Rect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export type TurntableGeometry = {
  /** Ancho y alto interiores de la sección (sin las ondas). */
  width: number;
  height: number;
  /** Diámetro, radio y centro de la mesa. */
  tableSize: number;
  tableRadius: number;
  tableTop: number;
  tableCenterX: number;
  tableCenterY: number;
  /** Diámetro del plato protagonista y escala de los demás. */
  plateSize: number;
  sideScale: number;
  /** Radio del anillo sobre el que están apoyados los cinco platos. */
  orbitRadius: number;
  /** Punto donde se ubica el plato protagonista. */
  focusX: number;
  focusY: number;
  /** Ángulo entre platos consecutivos. */
  angleStep: number;
  /** Distancia de scroll horizontal equivalente a un paso del carrusel. */
  step: number;
};

type ComputeTurntableGeometryInput = {
  width: number;
  height: number;
  /** Aire superior para despejar la ola que cuelga del header. */
  topOffset: number;
  /** Alto real del bloque de título + información. */
  headerHeight: number;
  /** Si título e información van en una fila (escritorio / apaisado). */
  rowLayout: boolean;
  /** Si se usa el preset de escritorio (pantallas de 1024 px o más). */
  desktop: boolean;
  /** Cajas del título y la información, para no pisarlas al subir el plato. */
  headerBlocks: Rect[];
  /** Tamaño máximo deseado para el plato protagonista. */
  preferredPlateSize: number;
};

function intersectsCircle(
  centerX: number,
  centerY: number,
  radius: number,
  rect: Rect,
) {
  const nearestX = Math.min(rect.right, Math.max(rect.left, centerX));
  const nearestY = Math.min(rect.bottom, Math.max(rect.top, centerY));
  return (
    Math.hypot(centerX - nearestX, centerY - nearestY) <
    radius + HEADER_CLEARANCE
  );
}

/**
 * Calcula toda la geometría de la escena. Devuelve `null` hasta que el
 * contenedor tiene medidas reales.
 */
export function computeTurntableGeometry({
  width,
  height,
  topOffset,
  headerHeight,
  rowLayout,
  desktop,
  headerBlocks,
  preferredPlateSize,
}: ComputeTurntableGeometryInput): TurntableGeometry | null {
  if (width <= 0 || height <= 0) return null;

  const scene = desktop ? DESKTOP_SCENE : MOBILE_SCENE;

  const tableRadius = Math.max(
    width * scene.tableRadiusWidthRatio,
    height * scene.tableRadiusHeightRatio,
  );

  function build(tableTop: number): TurntableGeometry {
    const verticalLimit = Math.max(
      0,
      height - tableTop - scene.plateEdgeMargin - PLATE_BOTTOM_MARGIN,
    );

    // El plato entra en la mesa, en el alto disponible y en el tope deseado.
    const plateSize = Math.max(
      0,
      Math.min(
        preferredPlateSize,
        tableRadius * scene.plateToTableRadius,
        verticalLimit,
      ),
    );

    const orbitRadius = Math.max(
      0,
      tableRadius - plateSize / 2 - scene.plateEdgeMargin,
    );
    const focusX = width / 2;
    const focusY = tableTop + scene.plateEdgeMargin + plateSize / 2;

    return {
      width,
      height,
      tableSize: tableRadius * 2,
      tableRadius,
      tableTop,
      tableCenterX: width / 2,
      tableCenterY: tableTop + tableRadius,
      plateSize,
      sideScale: scene.sideScale,
      orbitRadius,
      focusX,
      focusY,
      angleStep: PLATE_ANGLE_STEP,
      step: Math.max(1, plateSize * 0.6),
    };
  }

  // En mobile el texto va arriba y la mesa empieza debajo. En escritorio el
  // título y la información quedan a los costados: primero probamos que el
  // plato suba entre ambos; si los pisa, la mesa baja hasta debajo del texto.
  let geometry = build(
    topOffset +
      (rowLayout ? 0 : headerHeight + TEXT_GAP) +
      scene.tableOffsetY,
  );

  if (rowLayout) {
    const hitsHeader = headerBlocks.some((block) =>
      intersectsCircle(
        geometry.focusX,
        geometry.focusY,
        geometry.plateSize / 2,
        block,
      ),
    );
    if (hitsHeader) {
      geometry = build(
        topOffset + headerHeight + TEXT_GAP + scene.tableOffsetY,
      );
    }
  }

  return geometry;
}

/** Ancho de la columna de texto de Entradas en escritorio. */
export function deskPanelWidth(width: number) {
  return Math.min(520, Math.max(360, width * 0.36));
}

/** Escala de los platos vecinos en escritorio. */
const DESK_SIDE_SCALE = 0.62;

/**
 * Escritorio: el texto ocupa una columna a la izquierda y la mesa se centra en
 * el espacio que queda. El anillo se calcula a partir del plato para que los
 * vecinos nunca pisen al protagonista.
 */
export function computeDeskGeometry(width: number, height: number): TurntableGeometry | null {
  if (width <= 0 || height <= 0) return null;

  const panel = deskPanelWidth(width);
  const stage = width - panel;
  // Tope de 600 px: más grande que eso las fotos originales pierden definición.
  const plateSize = Math.min(height * 0.66, stage * 0.62, 600);
  const orbitRadius = plateSize * 0.74;
  const tableRadius = orbitRadius + plateSize / 2 + 22;
  const focusX = panel + stage * 0.5;
  const focusY = height * 0.53;
  const tableTop = focusY - plateSize / 2 - 22;

  return {
    width,
    height,
    tableSize: tableRadius * 2,
    tableRadius,
    tableTop,
    tableCenterX: focusX,
    tableCenterY: tableTop + tableRadius,
    plateSize,
    sideScale: DESK_SIDE_SCALE,
    orbitRadius,
    focusX,
    focusY,
    angleStep: PLATE_ANGLE_STEP,
    step: Math.max(1, plateSize * 0.6),
  };
}
