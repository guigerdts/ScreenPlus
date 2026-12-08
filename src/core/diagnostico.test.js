// VERIFICADO: objetivos de PPP del ADR 0006 y del desglose del ticket 06.
// SUPUESTO: redondeo a dos decimales en el informe del PPP efectivo.
import { expect, test } from 'vitest';
import { diagnosticarPpp, pppOrigenRequerido, totalPeliculas } from './diagnostico.js';

test('PPP de origen: 2 x LPI con mínimo 1,5 x; DTF 300', () => {
  expect(pppOrigenRequerido({ tecnica: 'serigrafia', lpi: 18 }))
    .toEqual({ objetivo: 36, minimoAbsoluto: 27 });
  expect(pppOrigenRequerido({ tecnica: 'dtf' }))
    .toEqual({ objetivo: 300, minimoAbsoluto: 300 });
});

test('PPP efectivo toma el peor eje y avisa cuando no alcanza', () => {
  const bajo = diagnosticarPpp({
    tecnica: 'serigrafia', lpi: 18,
    anchoMm: 100, altoMm: 100,
    anchoPx: 100, altoPx: 2540,
  });
  expect(bajo.pppEfectivo).toBeCloseTo(25.4, 2);
  expect(bajo.aviso).toBe(true);
  expect(bajo.porDebajoDelMinimo).toBe(true);

  const suficiente = diagnosticarPpp({
    tecnica: 'serigrafia', lpi: 18,
    anchoMm: 100, altoMm: 100,
    anchoPx: 4000, altoPx: 4000,
  });
  expect(suficiente.aviso).toBe(false);
});

test('total de películas se calcula por técnica con desglose', () => {
  expect(totalPeliculas({ tecnica: 'cmyk', baseBlanca: true, blancoLuces: true }))
    .toEqual({ total: 6, desglose: { color: 4, baseBlanca: 1, blancoLuces: 1 } });
  expect(totalPeliculas({ tecnica: 'spot', planas: 9, baseBlanca: true }))
    .toEqual({ total: 10, desglose: { planas: 9, baseBlanca: 1 } });
  expect(totalPeliculas({ tecnica: 'dtf' }))
    .toEqual({ total: 2, desglose: { color: 1, capaBlanca: 1 } });
});
