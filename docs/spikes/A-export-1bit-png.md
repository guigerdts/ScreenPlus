# Spike A — Exportar PNG 1-bit a 300 dpi desde UXP

**Estado:** PENDIENTE de ejecución manual. No marcar como resuelto sin evidencia.

## Pregunta

¿Puede un plugin UXP producir una **Película** PNG 1-bit positiva a 300 dpi desde Photoshop 2025?

## Hechos

- `document.saveAs` admite PNG y requiere un token de archivo UXP obtenido con almacenamiento; los ejemplos oficiales muestran `psd`, `jpg` y `psb`. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md]
- Existe `BitsPerChannelType.ONE` y `Document.bitsPerChannel` es de lectura/escritura. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/modules/constants.md]
- `executeAsModal` requiere `commandName` y permite `suspendHistory`/`resumeHistory`. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/executeasmodal.md]
- SUPUESTO: `document.saveAs.png(entry, options, true)` existe y conserva 1 bit y 300 dpi. Esto es precisamente lo que valida el spike.

## Código de prueba (no va al producto)

```js
const { app, core } = require('photoshop');
const { storage } = require('uxp');

async function probe() {
  await core.executeAsModal(async () => {
    const entry = await storage.localFileSystem.getFileForSaving('screenplus-spike-a.png');
    // SUPUESTO: saveAs.png y sus opciones; validar en ejecución.
    await app.activeDocument.saveAs.png(entry, {}, true);
  }, { commandName: 'ScreenPlus Spike A' });
}
```

## Protocolo manual

1. Abrir Photoshop 2025 con el plugin cargado.
2. Crear un documento de prueba con resolución 300 dpi y una rampa de grises conocida.
3. Convertir el documento a 1 bit por canal (bitmap) dentro del modal.
4. Ejecutar `probe()` desde la consola del plugin o DevTools.
5. Elegir ruta de salida en el diálogo del sistema.
6. Verificar el PNG con un inspector: bits por canal = 1, resolución = 300 dpi, patrón de rampa correcto, positivo (opaco = tinta).
7. Registrar resultado, versión exacta de Photoshop y capturas del inspector.

## Evidencia requerida

- Ruta del archivo generado y hash.
- Salida del inspector con bit depth y dpi.
- Comparación visual de la rampa.
- Versión de Photoshop y fecha de ejecución.

## Resultado

PENDIENTE. No hay evidencia; el ticket no puede cerrarse.
