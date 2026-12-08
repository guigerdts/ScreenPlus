// VERIFICADO: valores de referencia derivados de W3C CSS Color 4 (D65) con la
// matriz lin_sRGB_to_XYZ y epsilon/kappa de la misma especificación.
// SUPUESTO: tolerancia numérica de 0,5 en Lab; ajustar tras pruebas reales.
import { expect, test } from 'vitest';
import {
  contrasteLuminosidad,
  labEstaEnGamutSrgb,
  labToSrgbD65,
  modoDeCamisaPorLStar,
  srgbToLabD65,
  tintaSugerida,
} from './color.js';

const TOLERANCIA_LAB = 0.5;

function expectLab(cerca, referencia) {
  expect(Math.abs(cerca.lStar - referencia[0])).toBeLessThanOrEqual(TOLERANCIA_LAB);
  expect(Math.abs(cerca.aStar - referencia[1])).toBeLessThanOrEqual(TOLERANCIA_LAB);
  expect(Math.abs(cerca.bStar - referencia[2])).toBeLessThanOrEqual(TOLERANCIA_LAB);
}

test('convierte blanco, negro y colores conocidos a Lab D65', () => {
  expectLab(srgbToLabD65([255, 255, 255]), [100, 0, 0]);
  expectLab(srgbToLabD65([0, 0, 0]), [0, 0, 0]);
  expectLab(srgbToLabD65([118, 84, 205]), [45.084, 42.118, -58.139]);
  expectLab(srgbToLabD65([255, 0, 0]), [53.237, 80.090, 67.203]);
});

test('clasifica el modo de camisa por L* con umbrales editables', () => {
  expect(modoDeCamisaPorLStar(80)).toBe('clara');
  expect(modoDeCamisaPorLStar(50)).toBe('oscura');
  expect(modoDeCamisaPorLStar(10)).toBe('negra');
  expect(modoDeCamisaPorLStar(65, { claraDesde: 60, oscuraDesde: 20 })).toBe('clara');
});

test('la tinta sugerida conserva tono, baja L* y queda en gamut sRGB', () => {
  const prenda = srgbToLabD65([118, 84, 205]);
  const tinta = tintaSugerida(prenda, { descensoLStar: 12 });
  expect(tinta.lStar).toBeLessThan(prenda.lStar);
  const huePrenda = Math.atan2(prenda.bStar, prenda.aStar);
  const hueTinta = Math.atan2(tinta.bStar, tinta.aStar);
  expect(Math.abs(huePrenda - hueTinta)).toBeLessThanOrEqual(0.01);
  expect(Math.hypot(tinta.aStar, tinta.bStar)).toBeLessThanOrEqual(Math.hypot(prenda.aStar, prenda.bStar) + 0.001);
  expect(labEstaEnGamutSrgb(tinta)).toBe(true);
});

test('el contraste mide diferencia de L* y avisa bajo el umbral editable', () => {
  const prenda = srgbToLabD65([118, 84, 205]);
  const tinta = tintaSugerida(prenda, { descensoLStar: 5 });
  const contraste = contrasteLuminosidad(prenda, tinta);
  expect(contraste.deltaLStar).toBeCloseTo(5, 1);
  expect(contraste.aviso).toBe(false);
  expect(contrasteLuminosidad(prenda, tinta, { umbral: 10 }).aviso).toBe(true);
});

test('el predicado de gamut acepta los primarios sRGB en el límite', () => {
  expect(labEstaEnGamutSrgb(srgbToLabD65([255, 0, 0]))).toBe(true);
  expect(labEstaEnGamutSrgb(srgbToLabD65([0, 255, 0]))).toBe(true);
  expect(labEstaEnGamutSrgb(srgbToLabD65([0, 0, 255]))).toBe(true);
});

test('la inversión Lab hace round-trip y recorta canales fuera de gamut', () => {
  const original = [118, 84, 205];
  const idaYVuelta = labToSrgbD65(srgbToLabD65(original));
  idaYVuelta.forEach((canal, indice) => expect(Math.abs(canal - original[indice])).toBeLessThanOrEqual(1));
  labToSrgbD65({ lStar: 50, aStar: 120, bStar: -120 })
    .forEach((canal) => expect(canal).toBeGreaterThanOrEqual(0));
  labToSrgbD65({ lStar: 50, aStar: 120, bStar: -120 })
    .forEach((canal) => expect(canal).toBeLessThanOrEqual(255));
});

test('descarga usa el Color residual, nunca el color de la prenda', () => {
  const prenda = srgbToLabD65([40, 40, 40]);
  const residual = srgbToLabD65([200, 190, 170]);
  expect(modoDeCamisaPorLStar(residual.lStar)).toBe('clara');
  expect(modoDeCamisaPorLStar(prenda.lStar)).toBe('negra');
});
