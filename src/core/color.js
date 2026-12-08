// Núcleo puro: sin importaciones de Photoshop, UI ni adaptadores.
// VERIFICADO: transferencia sRGB y matrices lin_sRGB_to_XYZ / XYZ_to_lin_sRGB
// de W3C CSS Color 4: https://www.w3.org/TR/css-color-4
// VERIFICADO: D65 = [0.3127/0.3290, 1, (1-0.3127-0.3290)/0.3290];
// epsilon = 216/24389, kappa = 24389/27. Los whiteness usados por CSS para
// lab() son D50; aquí se usa D65 directo por decisión del proyecto.
const D65 = [0.3127 / 0.3290, 1, (1 - 0.3127 - 0.3290) / 0.3290];
const EPSILON = 216 / 24389;
const KAPPA = 24389 / 27;
// SUPUESTO: tolerancia numérica para el límite de gamut sRGB.
const TOLERANCIA_GAMUT = 1e-6;

const LIN_SRGB_TO_XYZ = [
  [506752 / 1228815, 87881 / 245763, 12673 / 70218],
  [87098 / 409605, 175762 / 245763, 12673 / 175545],
  [7918 / 409605, 87881 / 737289, 1001167 / 1053270],
];

const XYZ_TO_LIN_SRGB = [
  [12831 / 3959, -329 / 214, -1974 / 3959],
  [-851781 / 878810, 1648619 / 878810, 36519 / 878810],
  [705 / 12673, -2585 / 12673, 705 / 667],
];

function multiply(matrix, vector) {
  return matrix.map((row) => row.reduce((sum, value, index) => sum + value * vector[index], 0));
}

function linealizarSrgb(valor8Bit) {
  const valor = valor8Bit / 255;
  return valor <= 0.04045 ? valor / 12.92 : Math.pow((valor + 0.055) / 1.055, 2.4);
}

function gammaSrgb(valorLineal) {
  return valorLineal > 0.0031308
    ? 1.055 * Math.pow(valorLineal, 1 / 2.4) - 0.055
    : 12.92 * valorLineal;
}

function xyzToLab(xyz) {
  const f = xyz.map((valor, indice) => {
    const relativo = valor / D65[indice];
    return relativo > EPSILON ? Math.cbrt(relativo) : (KAPPA * relativo + 16) / 116;
  });
  return {
    lStar: 116 * f[1] - 16,
    aStar: 500 * (f[0] - f[1]),
    bStar: 200 * (f[1] - f[2]),
  };
}

function labToXyz({ lStar, aStar, bStar }) {
  const fY = (lStar + 16) / 116;
  const fX = aStar / 500 + fY;
  const fZ = fY - bStar / 200;
  const xyz = [
    Math.pow(fX, 3) > EPSILON ? Math.pow(fX, 3) : (116 * fX - 16) / KAPPA,
    lStar > KAPPA * EPSILON ? Math.pow((lStar + 16) / 116, 3) : lStar / KAPPA,
    Math.pow(fZ, 3) > EPSILON ? Math.pow(fZ, 3) : (116 * fZ - 16) / KAPPA,
  ];
  return xyz.map((valor, indice) => valor * D65[indice]);
}

export function srgbToLabD65([rojo8Bit, verde8Bit, azul8Bit]) {
  const lineal = [rojo8Bit, verde8Bit, azul8Bit].map(linealizarSrgb);
  return xyzToLab(multiply(LIN_SRGB_TO_XYZ, lineal));
}

// Los canales salen recortados a 8 bits [0,255]; para saber si el color
// original estaba fuera de gamut usar labEstaEnGamutSrgb.
export function labToSrgbD65(lab) {
  const lineal = multiply(XYZ_TO_LIN_SRGB, labToXyz(lab));
  return lineal.map((valor) => {
    const canal = Math.round(gammaSrgb(valor) * 255);
    return Math.max(0, Math.min(255, canal));
  });
}

export function labEstaEnGamutSrgb(lab) {
  return multiply(XYZ_TO_LIN_SRGB, labToXyz(lab))
    .every((valor) => valor >= -TOLERANCIA_GAMUT && valor <= 1 + TOLERANCIA_GAMUT);
}

// SUPUESTO: umbrales iniciales 70/30 sin validar con prendas reales.
export function modoDeCamisaPorLStar(lStar, { claraDesde = 70, oscuraDesde = 30 } = {}) {
  if (lStar >= claraDesde) return 'clara';
  if (lStar >= oscuraDesde) return 'oscura';
  return 'negra';
}

// SUPUESTO: descenso de L* y umbral de contraste sin validar; reducir croma
// hasta entrar en gamut sigue el principio de W3C CSS Color 4 §14.1.3.
export function tintaSugerida(labPrenda, { descensoLStar = 10 } = {}) {
  const lStarObjetivo = Math.max(0, labPrenda.lStar - descensoLStar);
  const croma = Math.hypot(labPrenda.aStar, labPrenda.bStar);
  const construir = (cromaActual) => {
    const escala = croma === 0 ? 0 : cromaActual / croma;
    return {
      lStar: lStarObjetivo,
      aStar: labPrenda.aStar * escala,
      bStar: labPrenda.bStar * escala,
    };
  };

  let minimo = 0;
  let maximo = croma;
  for (let iteracion = 0; iteracion < 24; iteracion++) {
    const medio = (minimo + maximo) / 2;
    if (labEstaEnGamutSrgb(construir(medio))) minimo = medio;
    else maximo = medio;
  }
  return construir(minimo);
}

export function contrasteLuminosidad(labPrenda, labTinta, { umbral = 3 } = {}) {
  const deltaLStar = Math.abs(labPrenda.lStar - labTinta.lStar);
  return { deltaLStar, aviso: deltaLStar < umbral };
}
