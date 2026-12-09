// Patrón compartido entre el plugin UXP y el verificador Node.
// SUPUESTO: valores SOLO 0 y 255; bordes, líneas de 1 px, cuadrícula y punteado.
const BLACK = 0;
const WHITE = 255;

function patternValueAt(xPx, yPx, anchoPx, altoPx, borderPx = 2) {
  if (xPx < borderPx || yPx < borderPx ||
      xPx >= anchoPx - borderPx || yPx >= altoPx - borderPx) return BLACK;
  if (xPx % 16 === 0 || yPx % 12 === 0) return BLACK;
  if (xPx >= 10 && xPx < 30 && yPx >= 10 && yPx < 30) return BLACK;
  if (xPx >= 40 && xPx < 80 && yPx >= 10 && yPx < 50 && (xPx + yPx) % 8 === 0) return BLACK;
  return WHITE;
}

function buildPatternBuffer(anchoPx, altoPx, borderPx = 2) {
  const buffer = new Uint8Array(anchoPx * altoPx);
  for (let yPx = 0; yPx < altoPx; yPx++) {
    for (let xPx = 0; xPx < anchoPx; xPx++) {
      buffer[yPx * anchoPx + xPx] = patternValueAt(xPx, yPx, anchoPx, altoPx, borderPx);
    }
  }
  return buffer;
}

function buildPatternTile(xPx, yPx, widthPx, heightPx, anchoPx, altoPx, borderPx = 2) {
  const buffer = new Uint8Array(widthPx * heightPx);
  for (let fila = 0; fila < heightPx; fila++) {
    for (let columna = 0; columna < widthPx; columna++) {
      buffer[fila * widthPx + columna] =
        patternValueAt(xPx + columna, yPx + fila, anchoPx, altoPx, borderPx);
    }
  }
  return buffer;
}

module.exports = { BLACK, WHITE, patternValueAt, buildPatternBuffer, buildPatternTile };
