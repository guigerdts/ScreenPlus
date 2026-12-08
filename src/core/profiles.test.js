// VERIFICADO: nombres de test en español y términos canónicos de GLOSSARY.md.
import { expect, test } from 'vitest';
import {
  defaultLpi,
  makeInkProfile,
  makeMeshProfile,
  makePerfilDeCamisa,
  perfilDeTintaPermiteCamisa,
  threadsPerInch,
  verificarPuntoMinimo,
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
  expect(perfil.meshTPerCm).toBe(36);
  expect(perfil.threadsPerCm).toBe(36);
  expect(perfil.threadsPerInch).toBeCloseTo(91.44, 2);
  expect(perfil.defaultLpi).toBe(20);
});

test('perfil de tinta conserva los campos definidos en los ADR', () => {
  // Valores de fixture SUPUESTO: no son defaults de producto.
  const perfil = makeInkProfile({
    nombre: 'reactiva',
    opacidad: 0.8,
    baseBlanca: false,
    camisasPermitidas: ['clara'],
    maxLpiPorMalla: { 33: 20, 36: 22, 43: 24 },
    minPuntoFraccionArea: 0.15,
  });
  expect(perfil).toMatchObject({
    nombre: 'reactiva',
    opacidad: 0.8,
    baseBlanca: false,
    camisasPermitidas: ['clara'],
    maxLpiPorMalla: { 33: 20, 36: 22, 43: 24 },
    minPuntoFraccionArea: 0.15,
  });
});

test('reactiva sin descarga bloquea camisa oscura, pero con descarga la permite', () => {
  const reactiva = makeInkProfile({
    nombre: 'reactiva',
    opacidad: 0.8,
    baseBlanca: false,
    camisasPermitidas: ['clara', 'oscura'],
    maxLpiPorMalla: {},
    minPuntoFraccionArea: 0.15,
  });
  const oscura = makePerfilDeCamisa({ lStar: 40, modo: 'oscura', colorResidual: null });
  expect(perfilDeTintaPermiteCamisa(reactiva, oscura)).toBe(false);
  expect(perfilDeTintaPermiteCamisa(reactiva, oscura, { descarga: true })).toBe(true);
  const clara = makePerfilDeCamisa({ lStar: 80, modo: 'clara', colorResidual: null });
  expect(perfilDeTintaPermiteCamisa(reactiva, clara)).toBe(true);
});

test('avisa cuando el punto requerido queda por debajo del punto mínimo', () => {
  const tinta = makeInkProfile({
    nombre: 'plastisol',
    opacidad: 1,
    baseBlanca: true,
    camisasPermitidas: ['clara', 'oscura', 'negra'],
    maxLpiPorMalla: {},
    minPuntoFraccionArea: 0.15,
  });
  expect(verificarPuntoMinimo(tinta, 0.1)).toEqual({ ok: false, warning: true });
  expect(verificarPuntoMinimo(tinta, 0.2)).toEqual({ ok: true, warning: false });
});
