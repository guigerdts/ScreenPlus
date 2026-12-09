// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp') / require('fs');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: imaging.getPixels/getData, dispose, putPixels, createImageDataFromBuffer,
// Layer.delete() y hostControl.suspendHistory/resumeHistory están documentados.
// VERIFICADO: componentSize=-1 usa la profundidad de origen; 8→Uint8Array, 16→Uint16Array, 32→Float32Array.
// SUPUESTO: los sourceBounds no se recortan; getData sigue válido tras dispose.
const { app, core, imaging } = require('photoshop');
const { entrypoints, storage } = require('uxp');
const fs = require('fs');
const os = require('os');

const TILE_SIZES_PX = [256, 512, 1024, 2048, 4096];
const REPETICIONES = 3;
const REPETICIONES_CMYK = 1;
const DEFAULT_COMPONENTS = 3;
const RANGO_16_BITS = '0..32768 (fullRange=false)';
const PROGRESO_PATH = 'plugin-data:/spike-b-cmyk-progreso.txt';
const out = document.getElementById('out');
let lines = [];
let historial = [];
let cmykPaso1Ok = false;
let carpetaResultados = null;

// VERIFICADO: sustitución local de rutas de usuario y correos antes de mostrar/copiar.
function sanitizar(texto) {
  return String(texto)
    .replace(/([A-Za-z]:\\Users\\)[^\\]+/gi, '$1<USUARIO>')
    .replace(/([A-Za-z]:\/Users\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/(\/Users\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/(\/home\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '<EMAIL>');
}

function log(texto) {
  lines.push(sanitizar(texto));
  out.value = sanitizar(lines.join('\n'));
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

// VERIFICADO: API estándar de JavaScript.
function now() {
  return globalThis.performance && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function mediana(valores) {
  const ordenados = [...valores].sort((a, b) => a - b);
  const mitad = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 1
    ? ordenados[mitad]
    : (ordenados[mitad - 1] + ordenados[mitad]) / 2;
}

function tipoArray(datos) {
  return datos && datos.constructor && datos.constructor.name
    ? datos.constructor.name
    : typeof datos;
}

// VERIFICADO: os.freemem()/totalmem() documentados; miden memoria del sistema.
// SUPUESTO: no se fuerza GC.
function memoryLabel() {
  return `libre=${os.freemem()} bytes, total=${os.totalmem()} bytes`;
}

function describeMode(doc) {
  const modo = String(doc.mode || '').toLowerCase();
  const bitsPorCanal = doc.bitsPerChannel || 8;
  if (modo.includes('gray')) {
    return { etiqueta: 'escala de grises', colorSpace: 'Grayscale', bitsPorCanal };
  }
  if (modo.includes('cmyk')) {
    return { etiqueta: 'CMYK', colorSpace: 'CMYK', bitsPorCanal };
  }
  return { etiqueta: 'RGB', colorSpace: 'RGB', bitsPorCanal };
}

async function escribirProgreso(paso, parametros) {
  const linea = `${new Date().toISOString()} | ${paso} | ${parametros}\n`;
  try {
    await fs.writeFile(PROGRESO_PATH, linea, { flag: 'a' });
  } catch (error) {
    log(`Aviso: no se pudo escribir progreso (${errorText(error)})`);
  }
}

async function leerProgreso() {
  try {
    return await fs.readFile(PROGRESO_PATH, { encoding: 'utf-8' });
  } catch (error) {
    return `(sin progreso previo: ${errorText(error)})`;
  }
}

async function readTile(doc, xPx, yPx, widthPx, heightPx) {
  const resultado = await imaging.getPixels({
    documentID: doc.id,
    sourceBounds: { left: xPx, top: yPx, width: widthPx, height: heightPx },
    componentSize: -1,
  });
  const datos = await resultado.imageData.getData({ chunky: true });
  return {
    imageData: resultado.imageData,
    data: datos,
    components: resultado.imageData.components || DEFAULT_COMPONENTS,
    componentSize: resultado.imageData.componentSize,
    tipoArray: tipoArray(datos),
    pixelFormat: resultado.imageData.pixelFormat,
    widthPx,
    heightPx,
  };
}

function compareColumnPairs(left, leftWidthPx, right, rightWidthPx, heightPx, components, leftCol, rightCol) {
  let mismatch = 0;
  for (let row = 0; row < heightPx; row++) {
    for (let component = 0; component < components; component++) {
      const a = left[(row * leftWidthPx + leftCol) * components + component];
      const b = right[(row * rightWidthPx + rightCol) * components + component];
      if (a !== b) mismatch++;
    }
  }
  return mismatch;
}

function compareRowPairs(top, bottom, widthPx, components, topRow, bottomRow) {
  let mismatch = 0;
  for (let column = 0; column < widthPx; column++) {
    for (let component = 0; component < components; component++) {
      const a = top[(topRow * widthPx + column) * components + component];
      const b = bottom[(bottomRow * widthPx + column) * components + component];
      if (a !== b) mismatch++;
    }
  }
  return mismatch;
}

function crearImagenEscritura(tesela, colorSpace) {
  const opciones = {
    width: tesela.widthPx,
    height: tesela.heightPx,
    components: tesela.components,
    chunky: true,
    colorSpace,
  };
  if (tesela.componentSize === 16) opciones.fullRange = false;
  return imaging.createImageDataFromBuffer(tesela.data, opciones);
}

function resumen() {
  log('RESUMEN ACUMULADO');
  log('modo | tesela_px | reps | lectura_ms_med | escritura_ms_med | delta_bytes_med | costuras');
  historial.forEach((fila) => {
    log(`${fila.modo} | ${fila.tamanoPx} | ${fila.reps} | ${fila.lecturaMed.toFixed(1)} | ` +
        `${fila.escrituraMed.toFixed(1)} | ${fila.deltaMed} | ${fila.costuras}`);
  });
  log('SPIKE PENDIENTE: pegar este resumen en .scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md');
}

function logModo(doc, modo) {
  log(`Documento: ${doc.name} ${doc.width}x${doc.height} px, ${doc.resolution} dpi`);
  log(`Modo: ${modo.etiqueta}, profundidad=${modo.bitsPorCanal} bits/canal, ` +
      `componentSize solicitado=-1, colorSpace=${modo.colorSpace}`);
  log('Memoria al inicio: ' + memoryLabel());
  log('Aviso: "costuras" compara lecturas del mismo píxel; no prueba la continuidad del semitono del ticket 04.');
}

async function barrido(doc, modo, repeticiones, experimental) {
  await core.executeAsModal(async (executionContext) => {
    const suspensionID = executionContext.hostControl.suspendHistory({
      documentID: doc.id,
      name: experimental ? 'Spike B CMYK experimental' : 'Spike B lectura y escritura',
    });
    try {
      for (const sizePx of TILE_SIZES_PX) {
        const lecturasMs = [];
        const escriturasMs = [];
        const deltasBytes = [];
        let costuras = 0;
        let detallesMostrados = false;

        for (let repeticion = 1; repeticion <= repeticiones; repeticion++) {
          // CORRECCIÓN: el contador se reinicia por repetición, no se acumula.
          let lecturas = 0;
          if (experimental) await escribirProgreso('inicio repeticion', `${sizePx}px rep=${repeticion}`);
          const libreInicio = os.freemem();
          const capaEscritura = await doc.createPixelLayer({
            name: `Spike B ${sizePx} rep ${repeticion}`,
            fillNeutral: true,
          });
          if (experimental) await escribirProgreso('capa creada', `layerID=${capaEscritura.id}`);
          const inicioRepeticion = now();
          let lecturaMs = 0;
          let escrituraMs = 0;
          let filaAnterior = null;

          for (let yPx = 0; yPx < doc.height; yPx += sizePx) {
            const filaActual = [];
            let anteriorEnFila = null;
            const tileHeightPx = Math.min(sizePx, doc.height - yPx);

            for (let xPx = 0; xPx < doc.width; xPx += sizePx) {
              const tileWidthPx = Math.min(sizePx, doc.width - xPx);
              if (experimental) await escribirProgreso('antes getPixels', `${xPx},${yPx} ${tileWidthPx}x${tileHeightPx}`);
              const inicioLectura = now();
              const tesela = await readTile(doc, xPx, yPx, tileWidthPx, tileHeightPx);
              lecturaMs += now() - inicioLectura;
              lecturas++;
              if (!detallesMostrados) {
                log(`Array usado: ${tesela.tipoArray}, componentSize=${tesela.componentSize}, ` +
                    `pixelFormat=${tesela.pixelFormat}` +
                    (tesela.componentSize === 16 ? `, rango=${RANGO_16_BITS}` : ''));
                detallesMostrados = true;
              }

              if (anteriorEnFila) {
                const franja = await readTile(doc, xPx - 1, yPx, 2, tileHeightPx);
                costuras += compareColumnPairs(
                  franja.data, 2, anteriorEnFila.data, anteriorEnFila.widthPx,
                  tileHeightPx, tesela.components, 0, anteriorEnFila.widthPx - 1
                );
                costuras += compareColumnPairs(
                  franja.data, 2, tesela.data, tileWidthPx,
                  tileHeightPx, tesela.components, 1, 0
                );
                franja.imageData.dispose();
              }

              if (filaAnterior && filaAnterior[xPx]) {
                const franja = await readTile(doc, xPx, yPx - 1, tileWidthPx, 2);
                const arriba = filaAnterior[xPx];
                costuras += compareRowPairs(
                  franja.data, arriba.data,
                  tileWidthPx, tesela.components, 0, arriba.heightPx - 1
                );
                costuras += compareRowPairs(
                  franja.data, tesela.data,
                  tileWidthPx, tesela.components, 1, 0
                );
                franja.imageData.dispose();
              }

              if (experimental) await escribirProgreso('antes putPixels', `${xPx},${yPx}`);
              const imagenEscritura = await crearImagenEscritura(tesela, modo.colorSpace);
              const inicioEscritura = now();
              await imaging.putPixels({
                documentID: doc.id,
                layerID: capaEscritura.id,
                imageData: imagenEscritura,
                replace: true,
                targetBounds: { left: xPx, top: yPx },
              });
              escrituraMs += now() - inicioEscritura;
              imagenEscritura.dispose();
              tesela.imageData.dispose();

              filaActual[xPx] = { data: tesela.data, widthPx: tileWidthPx, heightPx: tileHeightPx };
              anteriorEnFila = filaActual[xPx];
            }
            filaAnterior = filaActual;
          }

          const libreFin = os.freemem();
          if (experimental) await escribirProgreso('antes borrar capa', `layerID=${capaEscritura.id}`);
          capaEscritura.delete();
          lecturasMs.push(lecturaMs);
          escriturasMs.push(escrituraMs);
          deltasBytes.push(libreFin - libreInicio);
          log(`Tesela ${sizePx}px rep ${repeticion}: ${lecturas} lecturas, ` +
              `lectura=${lecturaMs.toFixed(1)} ms, escritura=${escrituraMs.toFixed(1)} ms, ` +
              `delta=${libreFin - libreInicio} bytes, ${(now() - inicioRepeticion).toFixed(1)} ms totales`);
        }

        const fila = {
          modo: modo.etiqueta,
          tamanoPx: sizePx,
          reps: repeticiones,
          lecturaMed: mediana(lecturasMs),
          escrituraMed: mediana(escriturasMs),
          deltaMed: mediana(deltasBytes),
          costuras,
        };
        historial.push(fila);
        log(`Mediana tesela ${sizePx}px: lectura=${fila.lecturaMed.toFixed(1)} ms, ` +
            `escritura=${fila.escrituraMed.toFixed(1)} ms, delta=${fila.deltaMed} bytes`);
        if (experimental) await escribirProgreso('fin tamano', `${sizePx}px`);
      }

      const inicioCompleta = now();
      const completa = await readTile(doc, 0, 0, doc.width, doc.height);
      const msCompleta = now() - inicioCompleta;
      const bytesPorTesela = TILE_SIZES_PX.map((sizePx) =>
        `${sizePx}:${sizePx * sizePx * completa.components} B`).join(', ');
      log(`Lectura completa: ${doc.width}x${doc.height} px en 1 llamada, ${msCompleta.toFixed(1)} ms, ` +
          `${completa.data.byteLength} bytes, array=${completa.tipoArray}, ` +
          `libre=${os.freemem()} bytes, bytes/tesela=${bytesPorTesela}`);
      completa.imageData.dispose();
    } finally {
      await executionContext.hostControl.resumeHistory(suspensionID, true);
    }
  }, { commandName: experimental ? 'Spike B CMYK experimental' : 'Spike B lectura y escritura' });
}

entrypoints.setup({
  plugin: { create() { return leerProgreso().then((texto) => {
    log('Plugin cargado.');
    log('Último progreso CMYK:');
    log(texto);
  }); } },
  panels: { spikeB: { create() { log('Panel Spike B creado.'); } } }
});

async function elegirCarpetaResultados() {
  try {
    const carpeta = await storage.localFileSystem.getFolder();
    if (!carpeta) {
      setEstado('Elección de carpeta cancelada');
      return;
    }
    carpetaResultados = carpeta;
    log(`Carpeta de resultados: ${carpeta.nativePath}`);
    setEstado('Carpeta elegida');
  } catch (error) {
    setEstado(`Error al elegir carpeta: ${errorText(error)}`, true);
  }
}

async function guardarResultadosB() {
  try {
    if (!carpetaResultados) {
      log('Sin carpeta de resultados: usar Copiar o Guardar.');
      return;
    }
    const nombre = `spike-b-resultados-${Date.now()}.txt`;
    const archivo = await carpetaResultados.createFile(nombre, { overwrite: true });
    const escritos = await archivo.write(lines.join('\n'), { format: storage.formats.utf8 });
    log(`Resultados guardados: ${archivo.nativePath} (${escritos} bytes)`);
  } catch (error) {
    log(`ERROR al guardar resultados automáticos: ${errorText(error)}`);
  }
}

function setEstado(texto, error = false) {
  const estado = document.getElementById('estado');
  estado.textContent = texto;
  estado.style.color = error ? '#a00' : '#060';
}

document.getElementById('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    setEstado('Copiado');
  } catch (error) {
    setEstado(`Error al copiar: ${errorText(error)}`, true);
    out.focus();
    out.select();
  }
});

document.getElementById('selectAll').addEventListener('click', () => {
  out.focus();
  out.select();
  setEstado('Seleccionado: Ctrl+C');
});

document.getElementById('save').addEventListener('click', async () => {
  try {
    const archivo = await storage.localFileSystem.getFileForSaving(
      'screenplus-spike-b-resultados.txt', { types: ['txt'] }
    );
    if (!archivo) {
      setEstado('Guardar cancelado');
      return;
    }
    const escritos = await archivo.write(lines.join('\n'), { format: storage.formats.utf8 });
    setEstado(`Guardado: ${escritos} bytes`);
  } catch (error) {
    setEstado(`Error al guardar: ${errorText(error)}`, true);
  }
});

document.getElementById('carpeta').addEventListener('click', elegirCarpetaResultados);

document.getElementById('run').addEventListener('click', async () => {
  const doc = app.activeDocument;
  if (!doc) {
    log('ERROR: no hay documento abierto en Photoshop.');
    return;
  }
  const modo = describeMode(doc);
  logModo(doc, modo);
  if (modo.etiqueta === 'CMYK') {
    log('BLOQUEO: CMYK puede cerrar Photoshop (2/2 intentos). No se llama a imaging.');
    log('Usar solo los botones experimentales si se acepta el riesgo.');
    return;
  }
  try {
    await barrido(doc, modo, REPETICIONES, false);
  } catch (error) {
    log(`ERROR: ${errorText(error)}`);
  }
  resumen();
  await guardarResultadosB();
});

document.getElementById('runCmyk1').addEventListener('click', async () => {
  const doc = app.activeDocument;
  if (!doc || describeMode(doc).etiqueta !== 'CMYK') {
    log('CMYK paso 1 requiere un documento CMYK abierto.');
    return;
  }
  const modo = describeMode(doc);
  logModo(doc, modo);
  log('ADVERTENCIA: este botón puede cerrar Photoshop. Progreso se escribe en ' + PROGRESO_PATH);
  await escribirProgreso('CMYK paso 1 inicio', 'getPixels 256x256 en 0,0');
  try {
    await core.executeAsModal(async () => {
      const tesela = await readTile(doc, 0, 0, Math.min(256, doc.width), Math.min(256, doc.height));
      log(`CMYK paso 1 OK: ${tesela.tipoArray}, componentSize=${tesela.componentSize}, componentes=${tesela.components}`);
      tesela.imageData.dispose();
      cmykPaso1Ok = true;
      await escribirProgreso('CMYK paso 1 OK', `array=${tesela.tipoArray} componentSize=${tesela.componentSize}`);
    }, { commandName: 'Spike B CMYK paso 1' });
  } catch (error) {
    cmykPaso1Ok = false;
    await escribirProgreso('CMYK paso 1 ERROR', errorText(error));
    log(`ERROR CMYK paso 1: ${errorText(error)}`);
  }
  await guardarResultadosB();
});

document.getElementById('runCmyk2').addEventListener('click', async () => {
  const doc = app.activeDocument;
  if (!doc || describeMode(doc).etiqueta !== 'CMYK') {
    log('CMYK paso 2 requiere un documento CMYK abierto.');
    return;
  }
  if (!cmykPaso1Ok) {
    log('CMYK paso 2 bloqueado: ejecutar primero el paso 1 con éxito.');
    return;
  }
  const modo = describeMode(doc);
  logModo(doc, modo);
  log('ADVERTENCIA: barrido CMYK experimental; puede cerrar Photoshop.');
  await escribirProgreso('CMYK paso 2 inicio', 'barrido completo, 1 repeticion');
  try {
    await barrido(doc, modo, REPETICIONES_CMYK, true);
    await escribirProgreso('CMYK paso 2 OK', 'barrido completado');
  } catch (error) {
    await escribirProgreso('CMYK paso 2 ERROR', errorText(error));
    log(`ERROR CMYK paso 2: ${errorText(error)}`);
  }
  resumen();
  await guardarResultadosB();
});
