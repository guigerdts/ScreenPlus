// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: require('photoshop') expone app/core/constants.
// VERIFICADO: document.saveAs.png(entry, options, asCopy) existe (Document.saveAs).
// SUPUESTO: saveAs.png conserva 1 bit y 300 dpi; esto es lo que mide el spike.
const { app, core, constants } = require('photoshop');
// VERIFICADO: storage.localFileSystem.getFileForSaving y File.read({format: formats.binary}).
// VERIFICADO: fs.writeFile/fs.readFile usan el esquema plugin-data:.
const { storage, entrypoints } = require('uxp');
const fs = require('fs');

const TARGET_DPI = 300;

const out = document.getElementById('out');
let lines = [];

function log(text) {
  lines.push(String(text));
  out.textContent = lines.join('\n');
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

function signature(buffer) {
  const view = new DataView(buffer);
  const expected = [137, 80, 78, 71, 13, 10, 26, 10];
  const actual = [];
  for (let i = 0; i < 8; i++) actual.push(view.getUint8(i));
  return actual.every((byte, i) => byte === expected[i]) ? 'PNG Valido' : 'Firma no PNG';
}

// VERIFICADO: estructura de chunks PNG según W3C PNG; se leen IHDR y pHYs, no se valida CRC.
function describePng(buffer) {
  const view = new DataView(buffer);
  if (signature(buffer) !== 'PNG Valido') return 'firma no PNG';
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
    const original = app.activeDocument;
    if (!original) throw new Error('No hay documento abierto en Photoshop.');
    log(`Documento: ${original.name} ${original.width}x${original.height} px`);
    log(`Antes: mode=${original.mode}, bitsPerChannel=${original.bitsPerChannel}, resolution=${original.resolution} dpi`);

    const entry = await storage.localFileSystem.getFileForSaving('screenplus-spike-a.png');
    let duplicate;
    await core.executeAsModal(async () => {
      duplicate = await original.duplicate('screenplus-spike-a-copy');
      await duplicate.changeMode(constants.ChangeMode.GRAYSCALE);
      await duplicate.changeMode(constants.ChangeMode.BITMAP);
      if (duplicate.resolution !== TARGET_DPI) {
        // SUPUESTO: ResampleMethod.NONE permite cambiar dpi sin resamplear;
        // la documentación lo marca como "Currently unsupported".
        try {
          await duplicate.resizeImage(duplicate.width, duplicate.height, TARGET_DPI, constants.ResampleMethod.NONE);
        } catch (error) {
          log(`Aviso: no se pudo forzar 300 dpi con NONE (${errorText(error)}).`);
        }
      }
      await duplicate.saveAs.png(entry, {}, true);
    }, { commandName: 'ScreenPlus Spike A' });

    log(`saveAs.png: OK -> ${entry.nativePath}`);
    const bytes = await entry.read({ format: storage.formats.binary });
    log(`Metadatos saveAs.png: ${describePng(bytes)}`);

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
