// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// SUPUESTO: la conversión a Bitmap con HALFTHRESHOLD es la causa probable del
// error "NAPI API failure: Number expected"; se miden dos variantes desde el panel.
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
let resultados = [];

function log(texto) {
  lines.push(String(texto));
  out.textContent = lines.join('\n');
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

function stackText(error) {
  if (!error || !error.stack) return 'sin stack';
  return String(error.stack).split('\n').slice(0, 6).join(' | ');
}

function valorNumerico(nombre, valor) {
  return `${nombre}: valor=${valor}, typeof=${typeof valor}, Number.isFinite=${Number.isFinite(valor)}`;
}

function valorSimple(nombre, valor) {
  return `${nombre}: valor=${String(valor)}, typeof=${typeof valor}`;
}

async function paso(etiqueta, fn, detalles = []) {
  const inicio = Date.now();
  log(`→ ${etiqueta}`);
  detalles.forEach((detalle) => log(`   ${detalle}`));
  try {
    const valor = await fn();
    const ms = Date.now() - inicio;
    resultados.push({ etiqueta, estado: 'OK', ms });
    log(`[OK] ${etiqueta} (${ms} ms)`);
    return { ok: true, valor };
  } catch (error) {
    const ms = Date.now() - inicio;
    resultados.push({ etiqueta, estado: 'ERROR', mensaje: errorText(error) });
    log(`[ERROR] ${etiqueta}: ${errorText(error)}`);
    log(`   stack: ${stackText(error)}`);
    return { ok: false, error };
  }
}

function resumen() {
  log('RESUMEN');
  resultados.forEach((resultado, indice) => {
    const detalle = resultado.mensaje ? ` — ${resultado.mensaje}` : '';
    log(`${indice + 1}. ${resultado.etiqueta}: ${resultado.estado}${detalle}`);
  });
  const ok = resultados.filter((resultado) => resultado.estado === 'OK').length;
  log(`Total: ${ok} OK, ${resultados.length - ok} ERROR`);
  log('SPIKE PENDIENTE: pegar este texto en .scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md');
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
        colorType: view.getUint8(start + 9),
      };
    }
    if (type === 'pHYs' && length >= 9) {
      phys = {
        xPxPerM: view.getUint32(start),
        yPxPerM: view.getUint32(start + 4),
        unit: view.getUint8(start + 8),
      };
    }
    offset = start + length + 4;
  }
  return JSON.stringify({ ihdr, phys });
}

function convertirBitmap(doc, variante) {
  if (variante === 'B') return doc.changeMode(constants.ChangeMode.BITMAP);
  return doc.changeMode(constants.ChangeMode.BITMAP, {
    method: constants.BitmapConversionType.HALFTHRESHOLD,
  });
}

entrypoints.setup({
  plugin: { create() { log('Plugin cargado.'); } },
  panels: { spikeA: { create() { log('Panel Spike A creado.'); } } }
});

document.getElementById('copy').addEventListener('click', () => {
  navigator.clipboard.writeText(lines.join('\n'));
});

document.getElementById('runA').addEventListener('click', () => ejecutar('A'));
document.getElementById('runB').addEventListener('click', () => ejecutar('B'));

async function ejecutar(variante) {
  lines = [];
  resultados = [];
  out.textContent = '';
  log(`Variante ${variante} — diagnóstico paso a paso`);
  log(valorSimple('ChangeMode.BITMAP', constants.ChangeMode.BITMAP));
  log(valorSimple('BitmapConversionType.HALFTHRESHOLD', constants.BitmapConversionType.HALFTHRESHOLD));

  const seleccion = await paso('seleccionar archivo de salida', async () => {
    return storage.localFileSystem.getFileForSaving('screenplus-spike-a.png');
  });
  if (!seleccion.ok) {
    resumen();
    return;
  }
  const entry = seleccion.valor;

  try {
    await core.executeAsModal(async () => {
      const creado = await paso('crear documento', async () => {
        return app.documents.add({
          width: WIDTH_PX,
          height: HEIGHT_PX,
          resolution: TARGET_DPI,
          mode: constants.NewDocumentMode.GRAYSCALE,
          fill: constants.DocumentFill.WHITE,
        });
      }, [
        valorNumerico('width', WIDTH_PX),
        valorNumerico('height', HEIGHT_PX),
        valorNumerico('resolution', TARGET_DPI),
        valorSimple('mode', constants.NewDocumentMode.GRAYSCALE),
      ]);
      if (!creado.ok) {
        log('Sin documento no se pueden ejecutar los pasos siguientes de Photoshop.');
        return;
      }
      const doc = creado.valor;
      log(`Documento: ${doc.width}x${doc.height} px, ${doc.resolution} dpi, modo=${doc.mode}`);

      if (doc.resolution !== TARGET_DPI) {
        await paso('fallback imageSize', async () => {
          await action.batchPlay([{
            _obj: 'imageSize',
            resolution: { _unit: 'densityUnit', _value: TARGET_DPI },
            _options: { dialogs: false },
          }], {});
          log(`Resolución tras fallback: ${app.activeDocument.resolution} dpi`);
        }, [valorNumerico('resolution', TARGET_DPI)]);
      }

      const patron = buildPatternBuffer();
      const datos = await paso('crear imageData', async () => {
        return imaging.createImageDataFromBuffer(patron, {
          width: WIDTH_PX,
          height: HEIGHT_PX,
          components: GRAYSCALE_COMPONENTS,
          chunky: false,
          colorSpace: 'Grayscale',
          colorProfile: 'Gray Gamma 2.2',
        });
      }, [
        valorNumerico('width', WIDTH_PX),
        valorNumerico('height', HEIGHT_PX),
        valorNumerico('components', GRAYSCALE_COMPONENTS),
      ]);

      if (datos.ok) {
        await paso('putPixels', async () => {
          await imaging.putPixels({
            documentID: doc.id,
            layerID: doc.activeLayers[0].id,
            imageData: datos.valor,
            replace: true,
            targetBounds: { left: 0, top: 0 },
            commandName: 'ScreenPlus Spike A pattern',
          });
        }, [
          valorNumerico('documentID', doc.id),
          valorNumerico('layerID', doc.activeLayers[0].id),
          valorNumerico('targetBounds.left', 0),
          valorNumerico('targetBounds.top', 0),
        ]);
      }

      await paso(`convertir a Bitmap (variante ${variante})`, async () => {
        await convertirBitmap(doc, variante);
      }, [
        valorSimple('mode', constants.ChangeMode.BITMAP),
        valorSimple('method', variante === 'A' ? constants.BitmapConversionType.HALFTHRESHOLD : '(sin opciones)'),
      ]);

      await paso('saveAs.png', async () => {
        await doc.saveAs.png(entry, {}, true);
        log(`Archivo: ${entry.nativePath}`);
      }, [valorSimple('asCopy', true)]);

      const reabierto = await paso('reabrir archivo', async () => app.open(entry));
      if (reabierto.ok) {
        await paso('getPixels y comparación', async () => {
          const resultado = await imaging.getPixels({
            documentID: reabierto.valor.id,
            sourceBounds: { left: 0, top: 0, width: WIDTH_PX, height: HEIGHT_PX },
            componentSize: 8,
          });
          const pixeles = await resultado.imageData.getData({ chunky: true });
          let distintos = 0;
          for (let i = 0; i < patron.length; i++) {
            if (pixeles[i] !== patron[i]) distintos++;
          }
          log(`Píxeles distintos del patrón: ${distintos} de ${patron.length}`);
        }, [
          valorNumerico('documentID', reabierto.valor.id),
          valorNumerico('sourceBounds.width', WIDTH_PX),
          valorNumerico('sourceBounds.height', HEIGHT_PX),
          valorNumerico('componentSize', 8),
        ]);
      }
    }, { commandName: 'ScreenPlus Spike A diagnóstico' });
  } catch (error) {
    log(`[ERROR] modal general: ${errorText(error)}`);
    log(`   stack: ${stackText(error)}`);
  }

  const lectura = await paso('leer IHDR y pHYs', async () => {
    const bytes = await entry.read({ format: storage.formats.binary });
    log(valorNumerico('byteLength leído', bytes.byteLength));
    return describePng(bytes);
  }, [valorSimple('format', 'storage.formats.binary')]);

  if (lectura.ok) {
    await paso('fs.writeFile de respaldo', async () => {
      const bytes = await entry.read({ format: storage.formats.binary });
      const escritos = await fs.writeFile('plugin-data:/spike-a-fs.png', new Uint8Array(bytes));
      log(valorNumerico('bytes escritos', escritos));
    }, [valorSimple('ruta', 'plugin-data:/spike-a-fs.png')]);
  }

  resumen();
}
