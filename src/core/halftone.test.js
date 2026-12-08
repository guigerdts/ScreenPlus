import { expect, test } from 'vitest';
import { amDot } from './halftone.js';

const BASE_OPTIONS = { lpi: 18, angleDeg: 45, dpi: 300 };
const FULL_SIZE_PX = 240;
// SUPUESTO: tolerancia de muestreo para 240x240 px; validar con mallas reales.
const COVERAGE_TOLERANCE = 0.03;

function coverage(tone, options = BASE_OPTIONS) {
  let covered = 0;
  for (let yPx = 0; yPx < FULL_SIZE_PX; yPx++) {
    for (let xPx = 0; xPx < FULL_SIZE_PX; xPx++) {
      covered += amDot(xPx, yPx, tone, options);
    }
  }
  return covered / (FULL_SIZE_PX * FULL_SIZE_PX);
}

test('rampa de tonos con cobertura media lineal dentro de la tolerancia', () => {
  for (const tone of [0.1, 0.3, 0.5, 0.9]) {
    expect(Math.abs(coverage(tone) - tone)).toBeLessThanOrEqual(COVERAGE_TOLERANCE);
  }
});

test('el resultado por teselas es idéntico al de la imagen completa', () => {
  const tileSizePx = 48;
  const full = [];
  for (let yPx = 0; yPx < FULL_SIZE_PX; yPx++) {
    for (let xPx = 0; xPx < FULL_SIZE_PX; xPx++) {
      full.push(amDot(xPx, yPx, 0.4, BASE_OPTIONS));
    }
  }
  for (let tileYPx = 0; tileYPx < FULL_SIZE_PX; tileYPx += tileSizePx) {
    for (let tileXPx = 0; tileXPx < FULL_SIZE_PX; tileXPx += tileSizePx) {
      for (let yPx = 0; yPx < tileSizePx; yPx++) {
        for (let xPx = 0; xPx < tileSizePx; xPx++) {
          const absoluteXPx = tileXPx + xPx;
          const absoluteYPx = tileYPx + yPx;
          expect(amDot(absoluteXPx, absoluteYPx, 0.4, BASE_OPTIONS))
            .toBe(full[absoluteYPx * FULL_SIZE_PX + absoluteXPx]);
        }
      }
    }
  }
});

test('los ángulos 0, 15, 45 y 75 producen cobertura lineal', () => {
  for (const angleDeg of [0, 15, 45, 75]) {
    const options = { ...BASE_OPTIONS, angleDeg };
    expect(Math.abs(coverage(0.35, options) - 0.35)).toBeLessThanOrEqual(COVERAGE_TOLERANCE);
  }
});

test('la función es determinista para las mismas coordenadas absolutas', () => {
  const first = amDot(13, 7, 0.4, BASE_OPTIONS);
  const second = amDot(13, 7, 0.4, BASE_OPTIONS);
  expect(first).toBe(second);
});
