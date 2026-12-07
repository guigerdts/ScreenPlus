// Núcleo puro: sin importaciones de Photoshop, UI ni adaptadores.
// VERIFICADO: 1 pulgada = 2,54 cm (definición internacional; NIST Unit Conversion
// recomienda usar factores exactos: https://www.nist.gov/pml/owm/metric-si/unit-conversion).
const CENTIMETERS_PER_INCH = 2.54;

// SUPUESTO: divisor empírico acordado en el grill; validar con mallas reales.
const LPI_DIVISOR = 4.5;
const REACTIVA = 'reactiva';

export function threadsPerInch(meshT) {
  return meshT * CENTIMETERS_PER_INCH;
}

export function defaultLpi(meshT) {
  return Math.floor(threadsPerInch(meshT) / LPI_DIVISOR);
}

export function makeMeshProfile(t) {
  return {
    t,
    threadsPerCm: t,
    threadsPerInch: threadsPerInch(t),
    defaultLpi: defaultLpi(t),
  };
}

export function makeInkProfile({ name, opacity, baseBlanca, allowedGarments, maxLpiByMesh, minDot }) {
  return { name, opacity, baseBlanca, allowedGarments, maxLpiByMesh, minDot };
}

export function makeGarmentProfile({ lStar, modo, colorResidual }) {
  return { lStar, modo, colorResidual };
}

export function inkAllowsGarment(ink, garment, { descarga = false } = {}) {
  if (ink.name === REACTIVA && descarga) return true;
  if (ink.name === REACTIVA && garment.modo !== 'clara') return false;
  return ink.allowedGarments.includes(garment.modo);
}

export function checkMinDot(ink, requiredDot) {
  const ok = requiredDot >= ink.minDot;
  return { ok, warning: !ok };
}
