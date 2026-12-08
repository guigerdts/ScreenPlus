// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: app.documents.add acepta width/height/resolution/mode/fill.
// VERIFICADO: imaging.createImageDataFromBuffer(components:1, colorSpace:"Grayscale").
// VERIFICADO: BitmapConversionType.HALFTHRESHOLD y BitmapConversionOptions.method/resolution.
// SUPUESTO: HALFTHRESHOLD corresponde al umbral 50 % sin trama; se mide aquí.
const { app, core, action, imaging, constants } = require('photoshop');
const { storage, entrypoints } = require('uxp');
const fs = require('fs');

const WIDTH_PX = 120;
const HEIGHT_PX = 80;
const TARGET_DPI = 300;
const BORDER_PX = 2;
const GRAYSCALE_COMPONENTS = 1;
const BLACK = 0;
const WHITE = 255;

const out = document.getElementById('out');
let lines = [];

function log(text) {
  lines.push(String(text));
  out.textContent = lines.join('\n');
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

// SUPUESTO: patrón conocido y determinista, diseñado para esta sonda.
function patternValueAt(xPx, yPx) {
  if (xPx < BORDER_PX || yPx < BORDER_PX ||
      xPx >= WIDTH_PX - BORDER_PX || yPx >= HEIGHT_PX - BORDER_PX) return BLACK;
  if (xPx % 16 === 0 || yPx % 12 === 0) return BLACK;
  if (xPx >= 10 && xPx < 30 && yPx >= 10 && yPx < 30) return BLACK;
  return WHITE;
}

function buildPatternBuffer() {
  const buffer = new Uint8Array(WIDTH_PX * HEIGHT_PX * GRAYSCALE_COMPONENTS);
  for (let yPx = 0; yPx < HEIGHT_PX; yPx++) {
    for (let xPx = 0; xPx < WIDTH_PX; xPx++) {
      buffer[(yPx * WIDTH_PX + xPx) * GRAYSCALE_COMPONENTS] = patternValueAt(xPx, yPx);
    }
  }
  return buffer;
}

function signature(buffer) {
  if (buffer.byteLength < 8) return 'buffer corto';
  const view = new DataView(buffer);
  const expected = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) {
    if (view.getUint8(i) !== expected[i]) return 'firma no PNG';
  }
  return 'PNG Valido';
}

// VERIFICADO: estructura de chunks PNG según W3C; se leen IHDR y pHYs, no se valida CRC.
function describePng(buffer) {
  const sig = signature(buffer);
  if (sig !== 'PNG Valido') return sig;
  const view = new DataView(buffer);
  let offset = 8;
  let ihdr = null;
  let phys = null;
  while (offset + 12 <= view.byteLength) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(
      view.getUint8(offset + 4), view.getUint8(offset + 5),
      view.getUint8(offset + 6), view.getUint8(offset + 7)
    );
    const start = offset + 8;
    if (type === 'IHDR' && length >= 13) {
      ihdr = {
        widthPx: view.getUint32(start),
        heightPx: view.getUint32(start + 4),
        depth: view.getUint8(start + 8),
        colorType: view.getUint8(start + 9)
      };
    }
    if (type === 'pHYs' && length >= 9) {
      phys = {
        xPxPerM: view.getUint32(start),
        yPxPerM: view.getUint32(start + 4),
        unit: view.getUint8(start + 8)
      };
    }
    offset = start + length + 4;
  }
  return JSON.stringify({ ihdr, phys });
}

// SUPUESTO: descriptor imageSize sin remuestreo; Context7 no devolvió su esquema.
async function setResolutionFallback(doc) {
  await action.batchPlay([{
    _obj: 'imageSize',
    resolution: { _unit: 'densityUnit', _value: TARGET_DPI },
    _options: { dialogs: false }
  }], {});
  log(`Alternativa imageSize aplicada; resolución ahora=${app.activeDocument.resolution} dpi`);
}

entrypoints.setup({
  plugin: { create() { log('Plugin cargado.'); } },
  panels: { spikeA: { create() { log('Panel Spike A creado.'); } } }
});

document.getElementById('copy').addEventListener('click', () => {
  navigator.clipboard.writeText(lines.join('\n'));
});

document.getElementById('run').addEventListener('click', async () => {
  lines = [];
  out.textContent = '';
  try {
    const entry = await storage.localFileSystem.getFileForSaving('screenplus-spike-a.png');
    const patternBuffer = buildPatternBuffer();

    await core.executeAsModal(async () => {
      const doc = await app.documents.add({
        width: WIDTH_PX,
        height: HEIGHT_PX,
        resolution: TARGET_DPI,
        mode: constants.NewDocumentMode.GRAYSCALE,
        fill: constants.DocumentFill.WHITE
      });
      log(`Documento creado: ${doc.width}x${doc.height} px, ${doc.resolution} dpi, modo=${doc.mode}`);
      if (doc.resolution !== TARGET_DPI) {
        try {
          await setResolutionFallback(doc);
        } catch (error) {
          log(`Aviso: imageSize sin remuestreo falló (${errorText(error)}).`);
        }
      }

      const imageData = await imaging.createImageDataFromBuffer(patternBuffer, {
        width: WIDTH_PX,
        height: HEIGHT_PX,
        components: GRAYSCALE_COMPONENTS,
        chunky: false,
        colorSpace: 'Grayscale',
        colorProfile: 'Gray Gamma 2.2'
      });
      await imaging.putPixels({
        documentID: doc.id,
        layerID: doc.activeLayers[0].id,
        imageData,
        replace: true,
        targetBounds: { left: 0, top: 0 },
        commandName: 'ScreenPlus Spike A pattern'
      });
      log('Patrón escrito con imaging.putPixels.');

      await doc.changeMode(constants.ChangeMode.BITMAP, {
        method: constants.BitmapConversionType.HALFTHRESHOLD
      });
      log('Convertido a Bitmap con HALFTHRESHOLD (sin trama).');

      await doc.saveAs.png(entry, {}, true);
      log(`saveAs.png: OK -> ${entry.nativePath}`);

      const reopened = await app.open(entry);
      const result = await imaging.getPixels({
        documentID: reopened.id,
        sourceBounds: { left: 0, top: 0, width: WIDTH_PX, height: HEIGHT_PX },
        componentSize: 8
      });
      // SUPUESTO: getData devuelve Uint8Array de 0/255 para Bitmap 1-bit.
      const pixels = await result.imageData.getData({ chunky: true });
      let mismatches = 0;
      for (let i = 0; i < patternBuffer.length; i++) {
        if (pixels[i] !== patternBuffer[i]) mismatches++;
      }
      log(`Píxeles distintos del patrón original: ${mismatches} de ${patternBuffer.length}`);
    }, { commandName: 'ScreenPlus Spike A' });

    const bytes = await entry.read({ format: storage.formats.binary });
    log(`Metadatos PNG: ${describePng(bytes)}`);
    log('Referencia: IHDR depth=1/colorType=0; pHYs ≈11811 px/m para 300 dpi (SUPUESTO).');

    try {
      const written = await fs.writeFile('plugin-data:/spike-a-fs.png', new Uint8Array(bytes));
      const back = await fs.readFile('plugin-data:/spike-a-fs.png');
      log(`fs.writeFile: OK, ${written} bytes, ${signature(back)}`);
      log(`Metadatos fs.writeFile: ${describePng(back)}`);
    } catch (error) {
      log(`fs.writeFile: FALLÓ - ${errorText(error)}`);
    }

    log('EVIDENCIA: pegar este texto completo en .scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md');
  } catch (error) {
    log(`ERROR: ${errorText(error)}`);
    log('No se marca el spike como resuelto; se requiere evidencia manual.');
  }
});
