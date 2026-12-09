// Código compartido entre el plugin UXP y Node. Sin APIs de Photoshop.
// Copia de src/core/halftone.js (ticket 04); la salida es 1 bit por píxel.
const INK_MAX_TONE = Math.PI / 4;
const CELL_CENTER = 0.5;
const RADIUS_SCALE = 2;

function amDot(xPx, yPx, tone, { lpi, angleDeg, dpi }) {
  if (tone <= 0) return 0;
  if (tone >= 1) return 1;
  const cellPx = dpi / lpi;
  const radians = angleDeg * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const rotatedXPx = xPx * cos + yPx * sin;
  const rotatedYPx = -xPx * sin + yPx * cos;
  const cellXPx = rotatedXPx / cellPx;
  const cellYPx = rotatedYPx / cellPx;
  const centeredXPx = cellXPx - Math.floor(cellXPx) - CELL_CENTER;
  const centeredYPx = cellYPx - Math.floor(cellYPx) - CELL_CENTER;
  const normalizedRadius = Math.hypot(centeredXPx, centeredYPx) * RADIUS_SCALE;
  if (tone <= INK_MAX_TONE) {
    return normalizedRadius <= RADIUS_SCALE * Math.sqrt(tone / Math.PI) ? 1 : 0;
  }
  return normalizedRadius > RADIUS_SCALE * Math.sqrt((1 - tone) / Math.PI) ? 1 : 0;
}

function radioNormalizado(xPx, yPx, { lpi, angleDeg, dpi }) {
  const cellPx = dpi / lpi;
  const radians = angleDeg * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const rotatedXPx = xPx * cos + yPx * sin;
  const rotatedYPx = -xPx * sin + yPx * cos;
  const cellXPx = rotatedXPx / cellPx;
  const cellYPx = rotatedYPx / cellPx;
  const centeredXPx = cellXPx - Math.floor(cellXPx) - CELL_CENTER;
  const centeredYPx = cellYPx - Math.floor(cellYPx) - CELL_CENTER;
  return Math.hypot(centeredXPx, centeredYPx) * RADIUS_SCALE;
}

function amDesdeRadio(radioNormalizado, tone) {
  if (tone <= 0) return 0;
  if (tone >= 1) return 1;
  if (tone <= INK_MAX_TONE) return radioNormalizado <= RADIUS_SCALE * Math.sqrt(tone / Math.PI) ? 1 : 0;
  return radioNormalizado > RADIUS_SCALE * Math.sqrt((1 - tone) / Math.PI) ? 1 : 0;
}

function rellenoTrivial(widthPx, heightPx) {
  const salida = new Uint8Array(widthPx * heightPx);
  for (let yPx = 0; yPx < heightPx; yPx++) {
    for (let xPx = 0; xPx < widthPx; xPx++) {
      salida[yPx * widthPx + xPx] = ((xPx + yPx) % 8 < 4) ? 1 : 0;
    }
  }
  return salida;
}

function varianteAmDirecta(widthPx, heightPx, opciones, tone) {
  const salida = new Uint8Array(widthPx * heightPx);
  for (let yPx = 0; yPx < heightPx; yPx++) {
    for (let xPx = 0; xPx < widthPx; xPx++) {
      salida[yPx * widthPx + xPx] = amDot(xPx, yPx, tone, opciones);
    }
  }
  return salida;
}

function varianteMatrizPrecalculada(widthPx, heightPx, opciones, tone) {
  const radios = new Float32Array(widthPx * heightPx);
  for (let yPx = 0; yPx < heightPx; yPx++) {
    for (let xPx = 0; xPx < widthPx; xPx++) {
      radios[yPx * widthPx + xPx] = radioNormalizado(xPx, yPx, opciones);
    }
  }
  const salida = new Uint8Array(widthPx * heightPx);
  for (let i = 0; i < salida.length; i++) salida[i] = amDesdeRadio(radios[i], tone);
  return salida;
}

function varianteIncrementalPorFila(widthPx, heightPx, opciones, tone) {
  const cellPx = opciones.dpi / opciones.lpi;
  const radians = opciones.angleDeg * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const salida = new Uint8Array(widthPx * heightPx);
  for (let yPx = 0; yPx < heightPx; yPx++) {
    const uBasePx = yPx * sin;
    const vBasePx = yPx * cos;
    for (let xPx = 0; xPx < widthPx; xPx++) {
      const uPx = uBasePx + xPx * cos;
      const vPx = (-xPx * sin) + vBasePx;
      const cellXPx = uPx / cellPx;
      const cellYPx = vPx / cellPx;
      const centeredXPx = cellXPx - Math.floor(cellXPx) - CELL_CENTER;
      const centeredYPx = cellYPx - Math.floor(cellYPx) - CELL_CENTER;
      const radioNormalizado = Math.hypot(centeredXPx, centeredYPx) * RADIUS_SCALE;
      salida[yPx * widthPx + xPx] = amDesdeRadio(radioNormalizado, tone);
    }
  }
  return salida;
}

function identicos(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function medir(fn) {
  const t0 = (typeof performance !== 'undefined' && performance.now)
    ? performance.now() : Date.now();
  const salida = fn();
  const t1 = (typeof performance !== 'undefined' && performance.now)
    ? performance.now() : Date.now();
  return { ms: t1 - t0, salida };
}

function benchmark(widthPx, heightPx, opciones = { lpi: 18, angleDeg: 45, dpi: 300 }, tone = 0.5) {
  const resultados = [];
  const add = (nombre, fn, referencia = null) => {
    const { ms, salida } = medir(fn);
    const fila = {
      nombre,
      ms,
      msPorMegapixel: ms / ((widthPx * heightPx) / 1e6),
      identico: referencia ? identicos(salida, referencia) : null,
    };
    resultados.push(fila);
    return salida;
  };

  add('a_relleno_trivial', () => rellenoTrivial(widthPx, heightPx));
  const b = add('b_am_directa', () => varianteAmDirecta(widthPx, heightPx, opciones, tone));
  add('c_matriz_precalculada', () => varianteMatrizPrecalculada(widthPx, heightPx, opciones, tone), b);
  add('d_incremental_fila', () => varianteIncrementalPorFila(widthPx, heightPx, opciones, tone), b);
  return resultados;
}

module.exports = { amDot, benchmark, identicos, rellenoTrivial };
