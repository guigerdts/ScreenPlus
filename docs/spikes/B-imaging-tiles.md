# Spike B — Rendimiento de imaging.getPixels/putPixels por teselas

**Estado:** PENDIENTE de ejecución manual. No marcar como resuelto sin evidencia.

## Pregunta

¿Es viable procesar archivos grandes por teselas con `imaging.getPixels`/`putPixels` sin degradar el tiempo de respuesta ni romper el historial?

## Hechos

- `imaging.getPixels` acepta `sourceBounds` como rectángulo y `componentSize` 8, 16 o 32. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/imaging.md]
- `imaging.putPixels` acepta `layerID`, `imageData`, `targetBounds` y `commandName`; la capa destino debe ser de píxeles. [VERIFICADO: misma fuente]
- `executeAsModal` ofrece `suspendHistory`/`resumeHistory` para agrupar cambios. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/executeasmodal.md]
- SUPUESTO: el tamaño de tesela óptimo y el uso de memoria en archivos grandes no están documentados; se miden aquí.

## Código de prueba (no va al producto)

```js
const { app, core, imaging } = require('photoshop');

async function probe(tileSize) {
  const doc = app.activeDocument;
  const layerID = doc.activeLayers[0].id;
  const bounds = { left: 0, top: 0, width: doc.width, height: doc.height };
  await core.executeAsModal(async () => {
    for (let y = bounds.top; y < bounds.height; y += tileSize) {
      for (let x = bounds.left; x < bounds.width; x += tileSize) {
        const tile = { left: x, top: y, width: Math.min(tileSize, bounds.width - x), height: Math.min(tileSize, bounds.height - y) };
        const { imageData } = await imaging.getPixels({ documentID: doc.id, layerID, sourceBounds: tile, componentSize: 8 });
        // Procesamiento inocuo: copiar de vuelta sin cambios.
        await imaging.putPixels({ documentID: doc.id, layerID, imageData, targetBounds: { left: x, top: y }, commandName: 'ScreenPlus Spike B' });
      }
    }
  }, { commandName: 'ScreenPlus Spike B' });
}
```

## Protocolo manual

1. Abrir Photoshop 2025 con el plugin cargado y un documento grande de prueba (p. ej. 10.000 × 10.000 px; tamaño exacto a registrar).
2. Ejecutar `probe(256)`, `probe(512)` y `probe(1024)` por separado, reiniciando el documento entre ejecuciones.
3. Medir tiempo total, pico de memoria y número de estados de historial creados.
4. Verificar que la imagen resultante es idéntica a la original (hash de píxeles) y que no hay costuras entre teselas.
5. Registrar los valores por tamaño de tesela.

## Evidencia requerida

- Tabla de tiempos y memoria por tamaño de tesela.
- Hash de píxeles antes y después.
- Captura del panel de historial mostrando un solo estado agrupado.
- Versión de Photoshop y fecha de ejecución.

## Decisión que habilita

Si el resultado es acceptable, se fija un tamaño de tesela por defecto. Si no, se documenta el límite y se reabre la decisión. No se decide por adelantado.

## Resultado

PENDIENTE. No hay evidencia; el ticket no puede cerrarse.
