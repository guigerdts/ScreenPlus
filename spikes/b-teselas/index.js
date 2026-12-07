// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: imaging.getPixels/sourceBounds/componentSize y imageData.getData({chunky:true}).
// SUPUESTO: los bounds solicitados no se recortan y components=3/4; se mide aquí.
// VERIFICADO: AGENTS.md exige toda acción de Photoshop dentro de executeAsModal.
const { app, core, imaging } = require('photoshop');
const { entrypoints } = require('uxp');

const TILE_SIZES_PX = [256, 512, 1024];
const DEFAULT_COMPONENTS = 3;
const out = document.getElementById('out');
let lines = [];

function log(text) {
  lines.push(String(text));
  out.textContent = lines.join('\n');
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

// VERIFICADO: API estándar de JavaScript; performance.memory no verificada en UXP.
function now() {
  return globalThis.performance && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function memoryLabel() {
  const used = globalThis.performance && performance.memory
    ? performance.memory.usedJSHeapSize
    : null;
  return typeof used === 'number' ? `${used} bytes` : 'no disponible (API no verificada)';
}

async function readTile(doc, xPx, yPx, widthPx, heightPx) {
  const result = await imaging.getPixels({
    documentID: doc.id,
    sourceBounds: { left: xPx, top: yPx, width: widthPx, height: heightPx },
    componentSize: 8
  });
  const data = await result.imageData.getData({ chunky: true });
  return {
    data,
    components: result.imageData.components || DEFAULT_COMPONENTS,
    widthPx,
    heightPx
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

function compareRowPairs(top, topHeightPx, bottom, bottomHeightPx, widthPx, components, topRow, bottomRow) {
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
  try {
    const doc = app.activeDocument;
    if (!doc) throw new Error('No hay documento abierto en Photoshop.');
    log(`Documento: ${doc.name} ${doc.width}x${doc.height} px, ${doc.resolution} dpi`);
    log('Memoria al inicio: ' + memoryLabel());

    await core.executeAsModal(async () => {
      for (const sizePx of TILE_SIZES_PX) {
        const started = now();
        let tiles = 0;
        let totalMs = 0;
        let seamMismatch = 0;
        let previousRow = null;

        for (let yPx = 0; yPx < doc.height; yPx += sizePx) {
          const currentRow = [];
          let previousInRow = null;
          const tileHeightPx = Math.min(sizePx, doc.height - yPx);

          for (let xPx = 0; xPx < doc.width; xPx += sizePx) {
            const tileWidthPx = Math.min(sizePx, doc.width - xPx);
            const tileStart = now();
            const tile = await readTile(doc, xPx, yPx, tileWidthPx, tileHeightPx);
            totalMs += now() - tileStart;
            tiles++;
            const components = tile.components;

            if (previousInRow) {
              const strip = await readTile(doc, xPx - 1, yPx, 2, tileHeightPx);
              seamMismatch += compareColumnPairs(
                strip.data, 2, previousInRow.data, previousInRow.widthPx,
                tileHeightPx, components, 0, previousInRow.widthPx - 1
              );
              seamMismatch += compareColumnPairs(
                strip.data, 2, tile.data, tileWidthPx,
                tileHeightPx, components, 1, 0
              );
            }

            if (previousRow && previousRow[xPx]) {
              const strip = await readTile(doc, xPx, yPx - 1, tileWidthPx, 2);
              const above = previousRow[xPx];
              seamMismatch += compareRowPairs(
                strip.data, 2, above.data, above.heightPx,
                tileWidthPx, components, 0, above.heightPx - 1
              );
              seamMismatch += compareRowPairs(
                strip.data, 2, tile.data, tileHeightPx,
                tileWidthPx, components, 1, 0
              );
            }

            currentRow[xPx] = tile;
            previousInRow = tile;
          }
          previousRow = currentRow;
        }

        log(`Tesela ${sizePx}px: ${tiles} lecturas, ${totalMs.toFixed(1)} ms totales, ` +
            `${(totalMs / Math.max(tiles, 1)).toFixed(2)} ms/tesela, ` +
            `desajustes de costura=${seamMismatch}, ` +
            `${(now() - started).toFixed(1)} ms totales, memoria=${memoryLabel()}`);
      }
    }, { commandName: 'ScreenPlus Spike B' });

    log('EVIDENCIA: pegar este texto completo en .scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md');
  } catch (error) {
    log(`ERROR: ${errorText(error)}`);
    log('No se marca el spike como resuelto; se requiere evidencia manual.');
  }
});
