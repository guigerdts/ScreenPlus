import { expect, test } from 'vitest';
import {
  checkMinDot,
  defaultLpi,
  inkAllowsGarment,
  makeGarmentProfile,
  makeInkProfile,
  makeMeshProfile,
  threadsPerInch,
} from './profiles.js';

test('convierte hilos por centímetro a hilos por pulgada con 2.54', () => {
  expect(threadsPerInch(33)).toBeCloseTo(83.82, 2);
  expect(threadsPerInch(40)).toBeCloseTo(101.6, 2);
});

test('LPI por defecto es floor(hilos por pulgada / 4.5) para 33T, 36T y 43T', () => {
  expect(defaultLpi(33)).toBe(18);
  expect(defaultLpi(36)).toBe(20);
  expect(defaultLpi(43)).toBe(24);
});

test('perfil de malla calcula T, hilos/cm, hilos/pulgada y LPI sin tabla fija', () => {
  const perfil = makeMeshProfile(36);
  expect(perfil.t).toBe(36);
  expect(perfil.threadsPerCm).toBe(36);
  expect(perfil.threadsPerInch).toBeCloseTo(91.44, 2);
  expect(perfil.defaultLpi).toBe(20);
});

test('perfil de tinta conserva los campos definidos en los ADR', () => {
  // Valores de fixture SUPUESTO: no son defaults de producto.
  const perfil = makeInkProfile({
    name: 'reactiva',
    opacity: 0.8,
    baseBlanca: false,
    allowedGarments: ['clara'],
    maxLpiByMesh: { 33: 20, 36: 22, 43: 24 },
    minDot: 0.15,
  });
  expect(perfil).toMatchObject({
    name: 'reactiva',
    opacity: 0.8,
    baseBlanca: false,
    allowedGarments: ['clara'],
    maxLpiByMesh: { 33: 20, 36: 22, 43: 24 },
    minDot: 0.15,
  });
});

test('reactiva sin descarga bloquea camisa oscura, pero con descarga la permite', () => {
  const reactiva = makeInkProfile({
    name: 'reactiva',
    opacity: 0.8,
    baseBlanca: false,
    allowedGarments: ['clara'],
    maxLpiByMesh: {},
    minDot: 0.15,
  });
  const oscura = makeGarmentProfile({ lStar: 40, modo: 'oscura', colorResidual: null });
  expect(inkAllowsGarment(reactiva, oscura)).toBe(false);
  expect(inkAllowsGarment(reactiva, oscura, { descarga: true })).toBe(true);
});

test('avisa cuando el punto requerido queda por debajo del punto mínimo', () => {
  const tinta = makeInkProfile({
    name: 'plastisol',
    opacity: 1,
    baseBlanca: true,
    allowedGarments: ['clara', 'oscura', 'negra'],
    maxLpiByMesh: {},
    minDot: 0.15,
  });
  expect(checkMinDot(tinta, 0.1)).toEqual({ ok: false, warning: true });
  expect(checkMinDot(tinta, 0.2)).toEqual({ ok: true, warning: false });
});
