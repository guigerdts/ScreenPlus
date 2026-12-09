// EXENCIÓN DE SPIKE: sonda desechable fuera de src/; no se promueve a producto.
// VERIFICADO: los entrypoints UXP usan require('photoshop') / require('uxp');
// la regla "ES modules" de AGENTS.md rige src/, no estos plugins de prueba.
// VERIFICADO: BitmapConversionOptions.resolution es number con default 72.
// SUPUESTO: el valor numérico esperado por method no está documentado; se prueban variantes.
const { app, core, action, imaging, constants } = require('photoshop');
const { storage, entrypoints } = require('uxp');
const fs = require('fs');
// VERIFICADO: UXP v6.5+ permite rutas relativas en require.
const patronCompartido = require('./pattern.js');

const WIDTH_PX = 120;
const HEIGHT_PX = 80;
const TARGET_DPI = 300;
const ANCHO_REAL_PX = 4725;
const ALTO_REAL_PX = 5906;
const TILE_REAL_PX = 1024;
const METROS_POR_PULGADA = 0.0254;
const BORDER_PX = 2;
const GRAYSCALE_COMPONENTS = 1;
const BLACK = 0;
const WHITE = 255;

const out = document.getElementById('out');
let lines = [];
let resultados = [];
let ultimoPng = null;
let ultimosDistintos = null;
let ultimaVariante = '';
let historialVariantes = [];

// VERIFICADO: sustitución local de rutas de usuario y correos antes de mostrar/copiar.
function sanitizar(texto) {
  return String(texto)
    .replace(/([A-Za-z]:\\Users\\)[^\\]+/gi, '$1<USUARIO>')
    .replace(/([A-Za-z]:\/Users\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/(\/Users\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/(\/home\/)[^/]+/gi, '$1<USUARIO>')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '<EMAIL>');
}

function textoParaCopiar() {
  return sanitizar(lines.join('\n'));
}

function log(texto) {
  lines.push(sanitizar(texto));
  out.value = textoParaCopiar();
}

function errorText(error) {
  return error && error.message ? error.message : String(error);
}

// VERIFICADO: API estándar de JavaScript; se usa para los tiempos de A4.
function now() {
  return Date.now();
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

function logOpciones(opciones) {
  if (!opciones) {
    log('   opciones: ausentes');
    return;
  }
  Object.entries(opciones).forEach(([clave, valor]) => {
    log(`   opción ${clave}: ${typeof valor === 'number'
      ? valorNumerico(clave, valor)
      : valorSimple(clave, valor)}`);
  });
}

function opcionesVariante(variante, resolutionDpi) {
  const method = constants.BitmapConversionType.HALFTHRESHOLD;
  if (variante === 'A1') return { method };
  // VERIFICADO: A2/A3 necesitan `resolution`; se usa SIEMPRE la del documento.
  if (variante === 'A2') return { method, resolution: resolutionDpi };
  if (variante === 'A3') return { method, resolution: resolutionDpi };
  return null;
}

function resumen() {
  log('RESUMEN');
  resultados.forEach((resultado, indice) => {
    const detalle = resultado.mensaje ? ` — ${resultado.mensaje}` : '';
    log(`${indice + 1}. ${resultado.etiqueta}: ${resultado.estado}${detalle}`);
  });
  const ok = resultados.filter((resultado) => resultado.estado === 'OK').length;
  log(`Total: ${ok} OK, ${resultados.length - ok} ERROR`);
  const ihdr = ultimoPng && ultimoPng.ihdr;
  const phys = ultimoPng && ultimoPng.phys;
  const es1Bit = ihdr && ihdr.profundidadBits === 1 && ihdr.tipoColor === 0;
  const dpi = phys && phys.unidad === 1 && Number.isFinite(phys.xPxPorM)
    ? Math.round(phys.xPxPorM * METROS_POR_PULGADA)
    : null;
  log(`Variante: ${ultimaVariante}`);
  log(`¿PNG de 1 bit? ${es1Bit ? 'SÍ' : 'NO'} — profundidad=${ihdr ? ihdr.profundidadBits : 'no disponible'}, tipoColor=${ihdr ? ihdr.tipoColor : 'no disponible'}`);
  log(`Resolución: ${dpi === null ? 'no disponible' : dpi + ' dpi'} — pHYs x=${phys ? phys.xPxPorM : 'no disponible'} px/m, unidad=${phys ? phys.unidad : 'no disponible'}`);
  log(`Fidelidad de píxeles: ${ultimosDistintos === null ? 'NO VERIFICADO' : `${ultimosDistintos} de ${WIDTH_PX * HEIGHT_PX} distintos`}`);
  log('SPIKE PENDIENTE: pegar este texto en .scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md');
}

function logTablaAcumulada() {
  log('TABLA ACUMULADA DE VARIANTES');
  log('variante | conversión | profundidad_IHDR | tipo_color_IHDR | dpi_por_pHYs | píxeles_distintos');
  historialVariantes.forEach((fila) => {
    log(`${fila.variante} | ${fila.conversion} | ${fila.profundidadBits} | ` +
        `${fila.tipoColor} | ${fila.dpi} | ${fila.distintos}`);
  });
}

function buildPatternBuffer(anchoPx = WIDTH_PX, altoPx = HEIGHT_PX) {
  return patronCompartido.buildPatternBuffer(anchoPx, altoPx, BORDER_PX);
}

function buildPatternTile(xPx, yPx, widthPx, heightPx, anchoPx, altoPx) {
  return patronCompartido.buildPatternTile(xPx, yPx, widthPx, heightPx, anchoPx, altoPx, BORDER_PX);
}

const BASE64_ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// VERIFICADO: codificación base64 pura en JS, sin Buffer/btoa (UXP no los garantiza).
function bytesABase64(bytes) {
  let salida = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    salida += BASE64_ALFABETO[(n >> 18) & 63] + BASE64_ALFABETO[(n >> 12) & 63];
    salida += i + 1 < bytes.length ? BASE64_ALFABETO[(n >> 6) & 63] : '=';
    salida += i + 2 < bytes.length ? BASE64_ALFABETO[n & 63] : '=';
  }
  return salida;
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

// VERIFICADO: IHDR y pHYs según W3C PNG; CRC no se valida.
function describePng(buffer) {
  const resultado = { estado: 'ERROR', ihdr: null, phys: null, mensaje: null };
  const firma = signature(buffer);
  if (firma !== 'PNG Valido') {
    resultado.mensaje = firma;
    return resultado;
  }
  const view = new DataView(buffer);
  let offset = 8;
  while (offset + 12 <= view.byteLength) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(
      view.getUint8(offset + 4), view.getUint8(offset + 5),
      view.getUint8(offset + 6), view.getUint8(offset + 7)
    );
    const start = offset + 8;
    if (type === 'IHDR' && length >= 13) {
      resultado.ihdr = {
        anchoPx: view.getUint32(start),
        altoPx: view.getUint32(start + 4),
        profundidadBits: view.getUint8(start + 8),
        tipoColor: view.getUint8(start + 9),
      };
    }
    if (type === 'pHYs' && length >= 9) {
      resultado.phys = {
        xPxPorM: view.getUint32(start),
        yPxPorM: view.getUint32(start + 4),
        unidad: view.getUint8(start + 8),
      };
    }
    offset = start + length + 4;
  }
  resultado.estado = 'OK';
  return resultado;
}

function logPng(meta) {
  const ihdr = meta.ihdr;
  const phys = meta.phys;
  log(`IHDR: anchoPx=${ihdr ? ihdr.anchoPx : 'no disponible'}, ` +
      `altoPx=${ihdr ? ihdr.altoPx : 'no disponible'}, ` +
      `profundidadBits=${ihdr ? ihdr.profundidadBits : 'no disponible'}, ` +
      `tipoColor=${ihdr ? ihdr.tipoColor : 'no disponible'}`);
  log(`pHYs: xPxPorM=${phys ? phys.xPxPorM : 'no disponible'}, ` +
      `yPxPorM=${phys ? phys.yPxPorM : 'no disponible'}, ` +
      `unidad=${phys ? phys.unidad : 'no disponible'}`);
  log(`Decodificación PNG: ${meta.estado}${meta.mensaje ? ' — ' + meta.mensaje : ''}`);
}

async function setResolutionFallback(doc) {
  // SUPUESTO: el descriptor imageSize acepta _target con _ref=_id del documento;
  // se dirige al documento creado, nunca a app.activeDocument genérico.
  await action.batchPlay([{
    _obj: 'imageSize',
    _target: { _ref: 'document', _id: doc.id },
    resolution: { _unit: 'densityUnit', _value: TARGET_DPI },
    _options: { dialogs: false },
  }], {});
  log(`Fallback imageSize aplicado al documento id=${doc.id}`);
}

entrypoints.setup({
  plugin: { create() { log('Plugin cargado.'); } },
  panels: { spikeA: { create() { log('Panel Spike A creado.'); } } }
});

async function guardarJuntoA(entry, sufijo = ultimaVariante) {
  // SUPUESTO: File.parent no apareció en la documentación consultada;
  // si no existe, se usa el selector de archivo como respaldo.
  const nombre = `screenplus-spike-a-${sufijo}-resultados.txt`;
  try {
    if (entry.parent && typeof entry.parent.createFile === 'function') {
      const archivo = await entry.parent.createFile(nombre, { overwrite: true });
      await archivo.write(textoParaCopiar(), { format: storage.formats.utf8 });
      log(`Resultados guardados junto al PNG: ${archivo.nativePath}`);
      return;
    }
    const archivo = await storage.localFileSystem.getFileForSaving(nombre, { types: ['txt'] });
    if (!archivo) {
      log('No se eligió archivo de resultados: usar Copiar o Guardar.');
      return;
    }
    await archivo.write(textoParaCopiar(), { format: storage.formats.utf8 });
    log(`Resultados guardados: ${archivo.nativePath}`);
  } catch (error) {
    log(`ERROR al guardar resultados automáticos: ${errorText(error)}`);
  }
}

// SUPUESTO: no hay GrayscaleConversionOptions documentada; se intenta sin opciones
// y se registra el error si Photoshop exige parámetros de conversión.
async function verificarFidelidad(doc, patron, anchoPx, altoPx) {
  try {
    const copia = await doc.duplicate('screenplus-spike-a-fidelidad');
    try {
      await copia.changeMode(constants.ChangeMode.GRAYSCALE);
      const resultado = await imaging.getPixels({
        documentID: copia.id,
        sourceBounds: { left: 0, top: 0, width: anchoPx, height: altoPx },
        componentSize: 8,
      });
      const pixeles = await resultado.imageData.getData({ chunky: true });
      let distintos = 0;
      for (let i = 0; i < patron.length; i++) {
        if (pixeles[i] !== patron[i]) distintos++;
      }
      ultimosDistintos = distintos;
      log(`Fidelidad (Bitmap→grises): ${distintos} de ${patron.length} píxeles distintos`);
    } finally {
      try {
        await copia.close(constants.SaveOptions.DONOTSAVECHANGES);
      } catch (error) {
        log(`Aviso al cerrar copia de fidelidad: ${errorText(error)}`);
      }
    }
  } catch (error) {
    ultimosDistintos = null;
    log(`Fidelidad NO verificable: ${errorText(error)}`);
    log('Vía alternativa propuesta: decodificar el PNG con librería de desarrollo (ticket 16) y comparar contra el patrón.');
  }
}

function setEstado(texto, error = false) {
  const estado = document.getElementById('estado');
  estado.textContent = texto;
  estado.style.color = error ? '#a00' : '#060';
}

document.getElementById('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(textoParaCopiar());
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
      'screenplus-spike-a-resultados.txt', { types: ['txt'] }
    );
    if (!archivo) {
      log('Guardar cancelado por el usuario.');
      return;
    }
    const escritos = await archivo.write(textoParaCopiar(), { format: storage.formats.utf8 });
    log(`Resultados guardados: ${archivo.nativePath} (${escritos} bytes)`);
  } catch (error) {
    log(`ERROR al guardar resultados: ${errorText(error)}`);
  }
});

['A1', 'A2', 'A3', 'B', 'BP'].forEach((variante) => {
  const boton = document.getElementById('run' + variante);
  if (boton) boton.addEventListener('click', () => ejecutar(variante));
});

document.getElementById('runA4').addEventListener('click', () => ejecutarEscalaReal());

async function ejecutar(variante) {
  resultados = [];
  ultimoPng = null;
  ultimosDistintos = null;
  ultimaVariante = variante;
  if (lines.length) log('\n=== Nueva ejecución ===');
  log(`Variante ${variante} — diagnóstico paso a paso`);
  log(valorSimple('ChangeMode.BITMAP', constants.ChangeMode.BITMAP));
  log(valorSimple('BitmapConversionType.HALFTHRESHOLD', constants.BitmapConversionType.HALFTHRESHOLD));

  const seleccion = await paso('seleccionar archivo de salida', async () => {
    return storage.localFileSystem.getFileForSaving(`screenplus-spike-a-${variante}.png`);
  });
  if (!seleccion.ok) {
    resumen();
    return;
  }
  const entry = seleccion.valor;

  try {
    await core.executeAsModal(async (executionContext) => {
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
      const suspensionID = executionContext.hostControl.suspendHistory({
        documentID: doc.id,
        name: 'ScreenPlus Spike A diagnóstico',
      });
      try {

      if (doc.resolution !== TARGET_DPI) {
        await paso('fallback imageSize', () => setResolutionFallback(doc), [valorNumerico('resolution', TARGET_DPI)]);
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
          });
        }, [
          valorNumerico('documentID', doc.id),
          valorNumerico('layerID', doc.activeLayers[0].id),
          valorNumerico('targetBounds.left', 0),
          valorNumerico('targetBounds.top', 0),
        ]);
      }

      const opciones = opcionesVariante(variante, doc.resolution);
      await paso(`convertir a Bitmap (variante ${variante})`, async () => {
        if (variante === 'BP') {
          // SUPUESTO: la forma exacta del descriptor imageMode no está documentada;
          // se prueba como sonda y se registran tipo/valor de cada campo.
          const descriptor = {
            _obj: 'imageMode',
            mode: { _enum: 'colorSpace', _value: constants.ChangeMode.BITMAP },
          };
          log(valorSimple('batchPlay._obj', descriptor._obj));
          log(valorSimple('batchPlay.mode._enum', descriptor.mode._enum));
          log(valorSimple('batchPlay.mode._value', descriptor.mode._value));
          await action.batchPlay([descriptor], {});
        } else if (opciones === null) {
          await doc.changeMode(constants.ChangeMode.BITMAP);
        } else {
          await doc.changeMode(constants.ChangeMode.BITMAP, opciones);
        }
      }, [valorSimple('mode', constants.ChangeMode.BITMAP), 'opciones enviadas:'].concat(
        opciones ? Object.entries(opciones).map(([clave, valor]) => typeof valor === 'number'
          ? valorNumerico(clave, valor)
          : valorSimple(clave, valor)) : []
      ));
      if (variante !== 'BP') logOpciones(opciones);

      await paso('saveAs.png', async () => {
        log(`Antes de saveAs: modo=${doc.mode}, bitsPorCanal=${doc.bitsPerChannel}`);
        log(valorNumerico('bitsPorCanal', doc.bitsPerChannel));
        await doc.saveAs.png(entry, {}, true);
        log(`Archivo: ${entry.nativePath}`);
      }, [valorSimple('asCopy', true)]);

      const reabierto = await paso('reabrir archivo', async () => app.open(entry));
      if (reabierto.ok) {
        log(`Reabierto: modo=${reabierto.valor.mode}, bitsPorCanal=${reabierto.valor.bitsPerChannel}`);
        log(valorNumerico('bitsPorCanal reabierto', reabierto.valor.bitsPerChannel));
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
          ultimosDistintos = distintos;
          log(`Píxeles distintos del patrón: ${distintos} de ${patron.length}`);
        }, [
          valorNumerico('documentID', reabierto.valor.id),
          valorNumerico('sourceBounds.width', WIDTH_PX),
          valorNumerico('sourceBounds.height', HEIGHT_PX),
          valorNumerico('componentSize', 8),
        ]);
      }

      await verificarFidelidad(doc, patron, WIDTH_PX, HEIGHT_PX);
      } finally {
        await executionContext.hostControl.resumeHistory(suspensionID, true);
      }
    }, { commandName: 'ScreenPlus Spike A diagnóstico' });
  } catch (error) {
    log(`[ERROR] modal general: ${errorText(error)}`);
    log(`   stack: ${stackText(error)}`);
  }

  let bytesPng = null;
  const lectura = await paso('leer IHDR y pHYs', async () => {
    bytesPng = await entry.read({ format: storage.formats.binary });
    log(valorNumerico('byteLength leído', bytesPng.byteLength));
    ultimoPng = describePng(bytesPng);
    logPng(ultimoPng);
    return ultimoPng.estado;
  }, [valorSimple('format', 'storage.formats.binary')]);

  if (lectura.ok && variante === 'A2' && bytesPng) {
    log('--- INICIO BASE64 PNG A2 ---');
    log(bytesABase64(new Uint8Array(bytesPng)));
    log('--- FIN BASE64 PNG A2 ---');
  }

  if (lectura.ok) {
    await paso('fs.writeFile de respaldo', async () => {
      const bytes = await entry.read({ format: storage.formats.binary });
      const escritos = await fs.writeFile('plugin-data:/spike-a-fs.png', new Uint8Array(bytes));
      log(valorNumerico('bytes escritos', escritos));
    }, [valorSimple('ruta', 'plugin-data:/spike-a-fs.png')]);
  }

  resumen();

  const conversion = resultados.find((resultado) => resultado.etiqueta.startsWith('convertir a Bitmap'));
  const ihdr = ultimoPng && ultimoPng.ihdr;
  const phys = ultimoPng && ultimoPng.phys;
  const dpi = phys && phys.unidad === 1 && Number.isFinite(phys.xPxPorM)
    ? Math.round(phys.xPxPorM * METROS_POR_PULGADA)
    : 'no disponible';
  const fila = {
    variante,
    conversion: conversion ? conversion.estado : 'no ejecutado',
    profundidadBits: ihdr ? ihdr.profundidadBits : 'no disponible',
    tipoColor: ihdr ? ihdr.tipoColor : 'no disponible',
    dpi,
    distintos: ultimosDistintos === null ? 'NO VERIFICADO' : ultimosDistintos,
  };
  const indice = historialVariantes.findIndex((entrada) => entrada.variante === variante);
  if (indice >= 0) historialVariantes[indice] = fila;
  else historialVariantes.push(fila);
  logTablaAcumulada();
  await guardarJuntoA(entry);
}

async function ejecutarEscalaReal() {
  if (lines.length) log('\n=== Nueva ejecución ===');
  log('A4 escala real — patrón por teselas de 1024 px');
  try {
    const entry = await storage.localFileSystem.getFileForSaving('screenplus-spike-a-A4.png');
    if (!entry) {
      log('Archivo de salida cancelado.');
      return;
    }
    await core.executeAsModal(async (executionContext) => {
      const inicioTotal = now();
      const doc = await app.documents.add({
        width: ANCHO_REAL_PX,
        height: ALTO_REAL_PX,
        resolution: TARGET_DPI,
        mode: constants.NewDocumentMode.GRAYSCALE,
        fill: constants.DocumentFill.WHITE,
      });
      const suspensionID = executionContext.hostControl.suspendHistory({
        documentID: doc.id,
        name: 'ScreenPlus Spike A4 escala real',
      });
      try {
        const inicioPatron = now();
        let escrituras = 0;
        let generacionMs = 0;
        let putMs = 0;
        for (let yPx = 0; yPx < doc.height; yPx += TILE_REAL_PX) {
          for (let xPx = 0; xPx < doc.width; xPx += TILE_REAL_PX) {
            const widthPx = Math.min(TILE_REAL_PX, doc.width - xPx);
            const heightPx = Math.min(TILE_REAL_PX, doc.height - yPx);
            const inicioGenerar = now();
            const buffer = buildPatternTile(xPx, yPx, widthPx, heightPx, doc.width, doc.height);
            generacionMs += now() - inicioGenerar;
            const imageData = await imaging.createImageDataFromBuffer(buffer, {
              width: widthPx,
              height: heightPx,
              components: GRAYSCALE_COMPONENTS,
              chunky: true,
              colorSpace: 'Grayscale',
              colorProfile: 'Gray Gamma 2.2',
            });
            const inicioPut = now();
            await imaging.putPixels({
              documentID: doc.id,
              layerID: doc.activeLayers[0].id,
              imageData,
              replace: true,
              targetBounds: { left: xPx, top: yPx },
            });
            putMs += now() - inicioPut;
            imageData.dispose();
            escrituras++;
          }
        }
        log(`Patrón por teselas: ${escrituras} putPixels; ` +
            `generación JS=${generacionMs.toFixed(1)} ms; putPixels=${putMs.toFixed(1)} ms; ` +
            `total etapa=${(now() - inicioPatron).toFixed(1)} ms`);

        const inicioConversion = now();
        await doc.changeMode(constants.ChangeMode.BITMAP, {
          method: constants.BitmapConversionType.HALFTHRESHOLD,
          resolution: doc.resolution,
        });
        log(`Conversión a Bitmap: ${(now() - inicioConversion).toFixed(1)} ms, resolución usada=${doc.resolution} dpi`);

        const inicioSave = now();
        await doc.saveAs.png(entry, {}, true);
        log(`saveAs.png: ${(now() - inicioSave).toFixed(1)} ms`);
        log(`Tiempo total dentro de modal: ${(now() - inicioTotal).toFixed(1)} ms`);
      } finally {
        await executionContext.hostControl.resumeHistory(suspensionID, true);
      }
    }, { commandName: 'ScreenPlus Spike A4 escala real' });

    const bytes = await entry.read({ format: storage.formats.binary });
    ultimoPng = describePng(bytes);
    log(valorNumerico('bytes PNG', bytes.byteLength));
    logPng(ultimoPng);
    log('Fidelidad a escala real: NO verificada; getPixels no admite Bitmap.');
    const ihdr = ultimoPng && ultimoPng.ihdr;
    const phys = ultimoPng && ultimoPng.phys;
    const dpi = phys && phys.unidad === 1 && Number.isFinite(phys.xPxPorM)
      ? Math.round(phys.xPxPorM * METROS_POR_PULGADA)
      : 'no disponible';
    const fila = {
      variante: 'A4',
      conversion: 'OK',
      profundidadBits: ihdr ? ihdr.profundidadBits : 'no disponible',
      tipoColor: ihdr ? ihdr.tipoColor : 'no disponible',
      dpi,
      distintos: 'NO VERIFICADO',
    };
    const indice = historialVariantes.findIndex((entrada) => entrada.variante === 'A4');
    if (indice >= 0) historialVariantes[indice] = fila;
    else historialVariantes.push(fila);
    logTablaAcumulada();
    await guardarJuntoA(entry, 'A4');
  } catch (error) {
    log(`ERROR A4 escala real: ${errorText(error)}`);
    log(`   stack: ${stackText(error)}`);
  }
}
