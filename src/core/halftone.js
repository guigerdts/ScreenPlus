// Núcleo puro: sin importaciones de Photoshop, UI ni adaptadores.
// SUPUESTO: cobertura lineal significa área de tinta proporcional al tono;
// para un punto redondo inscrito, radio = sqrt(tono / PI).
const INK_MAX_TONE = Math.PI / 4;
const CELL_CENTER = 0.5;
const RADIUS_SCALE = 2;

export function amDot(xPx, yPx, tone, { lpi, angleDeg, dpi }) {
  if (tone <= 0) return 0;
  if (tone >= 1) return 1;

  const cellPx = dpi / lpi;
  const radians = angleDeg * Math.PI / 180;
  const rotatedXPx = xPx * Math.cos(radians) + yPx * Math.sin(radians);
  const rotatedYPx = -xPx * Math.sin(radians) + yPx * Math.cos(radians);

  const cellXPx = rotatedXPx / cellPx;
  const cellYPx = rotatedYPx / cellPx;
  const centeredXPx = cellXPx - Math.floor(cellXPx) - CELL_CENTER;
  const centeredYPx = cellYPx - Math.floor(cellYPx) - CELL_CENTER;
  const normalizedRadius = Math.hypot(centeredXPx, centeredYPx) * RADIUS_SCALE;

  if (tone <= INK_MAX_TONE) {
    const dotRadius = RADIUS_SCALE * Math.sqrt(tone / Math.PI);
    return normalizedRadius <= dotRadius ? 1 : 0;
  }

  const holeRadius = RADIUS_SCALE * Math.sqrt((1 - tone) / Math.PI);
  return normalizedRadius > holeRadius ? 1 : 0;
}
