// Núcleo puro: sin importaciones de Photoshop, UI ni adaptadores.
// VERIFICADO: 1 pulgada = 2,54 cm (definición internacional; NIST Unit Conversion
// recomienda usar factores exactos: https://www.nist.gov/pml/owm/metric-si/unit-conversion).
const CENTIMETERS_PER_INCH = 2.54;

// SUPUESTO: divisor empírico acordado en el grill; validar con mallas reales.
const LPI_DIVISOR = 4.5;
// SUPUESTO: 'reactiva' es el valor usado en el Perfil de tinta; validar contra la UI.
const REACTIVA = 'reactiva';

export function threadsPerInch(meshTPerCm) {
  return meshTPerCm * CENTIMETERS_PER_INCH;
}

export function defaultLpi(meshTPerCm) {
  return Math.floor(threadsPerInch(meshTPerCm) / LPI_DIVISOR);
}

export function makeMeshProfile(meshTPerCm) {
  return {
    meshTPerCm,
    threadsPerCm: meshTPerCm,
    threadsPerInch: threadsPerInch(meshTPerCm),
    defaultLpi: defaultLpi(meshTPerCm),
  };
}

export function makeInkProfile({ nombre, opacidad, baseBlanca, camisasPermitidas, maxLpiPorMalla, minPuntoFraccionArea }) {
  return { nombre, opacidad, baseBlanca, camisasPermitidas, maxLpiPorMalla, minPuntoFraccionArea };
}

export function makePerfilDeCamisa({ lStar, modo, colorResidual }) {
  return { lStar, modo, colorResidual };
}

export function perfilDeTintaPermiteCamisa(perfilDeTinta, perfilDeCamisa, { descarga = false } = {}) {
  if (perfilDeTinta.nombre === REACTIVA && descarga) return true;
  if (perfilDeTinta.nombre === REACTIVA && perfilDeCamisa.modo !== 'clara') return false;
  return perfilDeTinta.camisasPermitidas.includes(perfilDeCamisa.modo);
}

export function verificarPuntoMinimo(perfilDeTinta, fraccionAreaPunto) {
  const ok = fraccionAreaPunto >= perfilDeTinta.minPuntoFraccionArea;
  return { ok, warning: !ok };
}
