// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: require relativo permitido desde UXP v6.5; benchmark.js es común a Node.
// SUPUESTO: Context7 no documentó WebAssembly ni Web Workers en Photoshop UXP.
const { storage, entrypoints } = require('uxp');
const benchmarkModulo = require('./benchmark.js');

const ANCHO_PX = 1024;
const ALTO_PX = 1024;
const OPCIONES = { lpi: 18, angleDeg: 45, dpi: 300 };
const TONO = 0.5;
const ANCHO_REAL_PX = 4725;
const ALTO_REAL_PX = 5906;
const PELICULAS = 4;

const out = document.getElementById('out');
let lines = [];

function sanitizar(texto) {
  return String(texto)
    .replace(/([A-Za-z]:\\Users\\)[^\\]+/gi, '$1<USUARIO>')
    .replace(/(\/Users\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/(\/home\/)[^/]+/gi, '$1<USUARIO>');
}

function log(texto) {
  lines.push(sanitizar(texto));
  out.value = sanitizar(lines.join('\n'));
}

function setEstado(texto, error = false) {
  const estado = document.getElementById('estado');
  estado.textContent = texto;
  estado.style.color = error ? '#a00' : '#060';
}

async function guardar() {
  try {
    const archivo = await storage.localFileSystem.getFileForSaving(
      'screenplus-spike-c-resultados.txt', { types: ['txt'] }
    );
    if (!archivo) { setEstado('Guardar cancelado'); return; }
    const escritos = await archivo.write(lines.join('\n'), { format: storage.formats.utf8 });
    setEstado(`Guardado: ${escritos} bytes`);
  } catch (error) {
    setEstado(`Error al guardar: ${error && error.message ? error.message : String(error)}`, true);
  }
}

entrypoints.setup({
  plugin: { create() { log('Plugin cargado.'); } },
  panels: { spikeC: { create() { log('Panel Spike C creado.'); } } }
});

document.getElementById('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    setEstado('Copiado');
  } catch (error) {
    setEstado(`Error al copiar: ${error && error.message ? error.message : String(error)}`, true);
    out.focus(); out.select();
  }
});

document.getElementById('selectAll').addEventListener('click', () => {
  out.focus(); out.select(); setEstado('Seleccionado: Ctrl+C');
});

document.getElementById('save').addEventListener('click', guardar);

document.getElementById('run').addEventListener('click', async () => {
  lines = [];
  out.value = '';
  log(`Spike C — ${ANCHO_PX}x${ALTO_PX} px, lpi=${OPCIONES.lpi}, angle=${OPCIONES.angleDeg}, dpi=${OPCIONES.dpi}, tono=${TONO}`);
  log('WebAssembly/Web Workers en UXP: NO documentado en Context7; marked SUPUESTO, no usado.');
  try {
    const resultados = benchmarkModulo.benchmark(ANCHO_PX, ALTO_PX, OPCIONES, TONO);
    const megapixelesTotales = (ANCHO_REAL_PX * ALTO_REAL_PX) / 1e6;
    log('variante | ms | ms/MP | identica_a_b | extrap_4_peliculas_ms');
    resultados.forEach((fila) => {
      log(`${fila.nombre} | ${fila.ms.toFixed(1)} | ${fila.msPorMegapixel.toFixed(1)} | ` +
          `${fila.identico === null ? 'n/a' : (fila.identico ? 'SÍ' : 'NO (INVÁLIDA)')} | ` +
          `${(fila.msPorMegapixel * megapixelesTotales * PELICULAS).toFixed(0)}`);
    });
    log('Comparar con Node: node scripts/benchmark-semitono.js (mismo benchmark.js).');
    log('SPIKE PENDIENTE: pegar este resumen en docs/reports/ del Spike C.');
    setEstado('Medición completada');
  } catch (error) {
    log(`ERROR: ${error && error.message ? error.message : String(error)}`);
    setEstado('Error en la medición', true);
  }
});
