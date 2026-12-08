// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: getPixels/getData, PhotoshopImageData.dispose, putPixels,
// Document.createPixelLayer, Layer.delete() y hostControl.suspendHistory/resumeHistory
// existen en la documentación oficial de Adobe (executeAsModal).
// SUPUESTO: los sourceBounds solicitados no se recortan y components=3/4.
const { app, core, imaging } = require('photoshop');
const { entrypoints } = require('uxp');
const os = require('os');

const TILE_SIZES_PX = [256, 512, 1024];
const DEFAULT_COMPONENTS = 3;
const out = document.getElementById('out');
let lines = [];
let historial = [];

function log(texto) {
  lines.push(String(texto));
  out.textContent = lines.join('\n');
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

// VERIFICADO: os.freemem() y os.totalmem() están documentados en UXP.
// Miden memoria del sistema, no heap del plugin.
// SUPUESTO: no se fuerza GC; las diferencias pueden incluir caché de Photoshop.
function memoryLabel() {
  return `libre=${os.freemem()} bytes, total=${os.totalmem()} bytes`;
}

function describeMode(doc) {
  const modo = String(doc.mode || '').toLowerCase();
  const bitsPorCanal = doc.bitsPerChannel || 8;
  const componentSizeBits = bitsPorCanal === 16 ? 16 : 8;
  if (modo.includes('gray')) {
    return { etiqueta: 'escala de grises', colorSpace: 'Grayscale', componentSizeBits, bitsPorCanal };
  }
  if (modo.includes('cmyk')) {
    return { etiqueta: 'CMYK', colorSpace: 'CMYK', componentSizeBits, bitsPorCanal };
  }
  return { etiqueta: 'RGB', colorSpace: 'RGB', componentSizeBits, bitsPorCanal };
}

// VERIFICADO: el cronómetro envuelve getPixels Y getData, por lo que mide la copia real de bytes.
async function readTile(doc, xPx, yPx, widthPx, heightPx, componentSizeBits) {
  const result = await imaging.getPixels({
    documentID: doc.id,
    sourceBounds: { left: xPx, top: yPx, width: widthPx, height: heightPx },
    componentSize: componentSizeBits,
  });
  const data = await result.imageData.getData({ chunky: true });
  return {
    imageData: result.imageData,
    data,
    components: result.imageData.components || DEFAULT_COMPONENTS,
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

function resumen() {
  log('RESUMEN ACUMULADO');
  log('modo | tesela_px | lecturas | lectura_ms | lectura_ms/tesela | escritura_ms | escritura_ms/tesela | costuras | libre_inicio_bytes | libre_fin_bytes | delta_bytes');
  historial.forEach((fila) => {
    log(`${fila.modo} | ${fila.tamanoPx} | ${fila.lecturas} | ${fila.lecturaMs.toFixed(1)} | ` +
        `${fila.lecturaPorTesela.toFixed(2)} | ${fila.escrituraMs.toFixed(1)} | ` +
        `${fila.escrituraPorTesela.toFixed(2)} | ${fila.costuras} | ${fila.libreInicio} | ` +
        `${fila.libreFin} | ${fila.deltaBytes}`);
  });
  log('SPIKE PENDIENTE: pegar este resumen en .scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md');
}

entrypoints.setup({
  plugin: { create() { log('Plugin cargado.'); } },
  panels: { spikeB: { create() { log('Panel Spike B creado.'); } } }
});

document.getElementById('copy').addEventListener('click', () => {
  navigator.clipboard.writeText(lines.join('\n'));
});

document.getElementById('run').addEventListener('click', async () => {
  lines = [];
  out.textContent = '';
  const doc = app.activeDocument;
  if (!doc) {
    log('ERROR: no hay documento abierto en Photoshop.');
    return;
  }
  const modo = describeMode(doc);
  log(`Documento: ${doc.name} ${doc.width}x${doc.height} px, ${doc.resolution} dpi`);
  log(`Modo detectado: ${modo.etiqueta}, ${modo.bitsPorCanal} bits/canal, ` +
      `componentSize=${modo.componentSizeBits}, colorSpace=${modo.colorSpace}`);
  log('Memoria al inicio: ' + memoryLabel());
  log('Aviso: "costuras" compara lecturas del mismo píxel; no prueba la continuidad del semitono del ticket 04.');

  try {
    await core.executeAsModal(async (executionContext) => {
      const suspensionID = executionContext.hostControl.suspendHistory({
        documentID: doc.id,
        name: 'Spike B escritura por teselas',
      });
      try {
        for (const sizePx of TILE_SIZES_PX) {
        const libreInicio = os.freemem();
        const capaEscritura = await doc.createPixelLayer({
          name: 'Spike B escritura ' + sizePx,
          fillNeutral: true,
        });
        const inicioTamano = now();
        let lecturas = 0;
        let lecturaMs = 0;
        let escrituraMs = 0;
        let costuras = 0;
        let filaAnterior = null;

        for (let yPx = 0; yPx < doc.height; yPx += sizePx) {
          const filaActual = [];
          let anteriorEnFila = null;
          const tileHeightPx = Math.min(sizePx, doc.height - yPx);

          for (let xPx = 0; xPx < doc.width; xPx += sizePx) {
            const tileWidthPx = Math.min(sizePx, doc.width - xPx);
            const inicioLectura = now();
            const tesela = await readTile(doc, xPx, yPx, tileWidthPx, tileHeightPx, modo.componentSizeBits);
            lecturaMs += now() - inicioLectura;
            lecturas++;

            if (anteriorEnFila) {
              const franja = await readTile(doc, xPx - 1, yPx, 2, tileHeightPx, modo.componentSizeBits);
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
              const franja = await readTile(doc, xPx, yPx - 1, tileWidthPx, 2, modo.componentSizeBits);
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

            const imagenEscritura = await imaging.createImageDataFromBuffer(tesela.data, {
              width: tileWidthPx,
              height: tileHeightPx,
              components: tesela.components,
              chunky: true,
              colorSpace: modo.colorSpace,
            });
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
            // SUPUESTO: getData devuelve una copia tipada que sigue siendo válida
            // después de liberar el PhotoshopImageData con dispose().
            tesela.imageData.dispose();

            filaActual[xPx] = { data: tesela.data, widthPx: tileWidthPx, heightPx: tileHeightPx };
            anteriorEnFila = filaActual[xPx];
          }
          filaAnterior = filaActual;
        }

        const libreFin = os.freemem();
        capaEscritura.delete();
        const fila = {
          modo: modo.etiqueta,
          tamanoPx: sizePx,
          lecturas,
          lecturaMs,
          lecturaPorTesela: lecturaMs / Math.max(lecturas, 1),
          escrituraMs,
          escrituraPorTesela: escrituraMs / Math.max(lecturas, 1),
          costuras,
          libreInicio,
          libreFin,
          deltaBytes: libreFin - libreInicio,
        };
        historial.push(fila);
        log(`Tesela ${sizePx}px: ${lecturas} lecturas, lectura=${fila.lecturaMs.toFixed(1)} ms ` +
            `(${fila.lecturaPorTesela.toFixed(2)} ms/tesela), escritura=${fila.escrituraMs.toFixed(1)} ms ` +
            `(${fila.escrituraPorTesela.toFixed(2)} ms/tesela), costuras=${costuras}, ` +
            `${(now() - inicioTamano).toFixed(1)} ms totales, ` +
            `libreInicio=${libreInicio}, libreFin=${libreFin}, delta=${fila.deltaBytes} bytes`);
      }
      } finally {
        await executionContext.hostControl.resumeHistory(suspensionID, true);
      }
    }, { commandName: 'Spike B lectura y escritura' });
  } catch (error) {
    log(`ERROR: ${errorText(error)}`);
  }

  resumen();
});
