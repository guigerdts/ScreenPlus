// Fija que la copia del semitono en el Spike C siga idéntica a src/core/halftone.js.
import { expect, test } from 'vitest';
import { createRequire } from 'node:module';
import { amDot as amDotCore } from '../../src/core/halftone.js';

const require = createRequire(import.meta.url);
const { amDot: amDotSpike } = require('./benchmark.js');

const opciones = { lpi: 18, angleDeg: 45, dpi: 300 };

test('la copia del semitono coincide con core para rampa y coordenadas', () => {
  for (const tono of [0, 0.1, 0.35, 0.5, 0.9, 1]) {
    for (let yPx = 0; yPx < 64; yPx += 7) {
      for (let xPx = 0; xPx < 64; xPx += 5) {
        expect(amDotSpike(xPx, yPx, tono, opciones))
          .toBe(amDotCore(xPx, yPx, tono, opciones));
      }
    }
  }
});
