// Uso: node scripts/benchmark-semitono.js
// Usa el MISMO benchmark.js que el plugin UXP del Spike C.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { benchmark } = require('../spikes/c-semitono-rendimiento/benchmark.js');

const ANCHO_PX = 1024;
const ALTO_PX = 1024;
const OPCIONES = { lpi: 18, angleDeg: 45, dpi: 300 };
const TONO = 0.5;
const ANCHO_REAL_PX = 4725;
const ALTO_REAL_PX = 5906;
const PELICULAS = 4;

const resultados = benchmark(ANCHO_PX, ALTO_PX, OPCIONES, TONO);
const megapixelesTotales = (ANCHO_REAL_PX * ALTO_REAL_PX) / 1e6;
console.log(`Node — ${ANCHO_PX}x${ALTO_PX} px, lpi=${OPCIONES.lpi}, angle=${OPCIONES.angleDeg}, dpi=${OPCIONES.dpi}, tono=${TONO}`);
console.log('variante | ms | ms/MP | identica_a_b | extrap_4_peliculas_ms');
resultados.forEach((fila) => {
  console.log(`${fila.nombre} | ${fila.ms.toFixed(1)} | ${fila.msPorMegapixel.toFixed(1)} | ` +
    `${fila.identico === null ? 'n/a' : (fila.identico ? 'SÍ' : 'NO (INVÁLIDA)')} | ` +
    `${(fila.msPorMegapixel * megapixelesTotales * PELICULAS).toFixed(0)}`);
});
