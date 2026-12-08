# Spike A — Exportar PNG 1-bit a 300 dpi

**Estado:** PENDIENTE de ejecución manual. No marcar como resuelto sin evidencia.

## Pregunta

¿Puede un plugin UXP crear un documento en escala de grises a 300 dpi, convertirlo a Bitmap con umbral 50 % y exportar un PNG 1-bit que conserve patrón, profundidad y resolución?

## Hechos verificados

- `app.documents.add({width, height, resolution, mode, fill})` acepta resolución y modo. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/documents]
- `imaging.createImageDataFromBuffer` admite `components: 1`, `colorSpace: "Grayscale"`, `colorProfile: "Gray Gamma 2.2"`. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging]
- `imaging.putPixels` escribe un buffer en una capa de píxeles. [VERIFICADO: misma fuente]
- `BitmapConversionType.HALFTHRESHOLD` y `BitmapConversionOptions.method/resolution` existen para `changeMode(BITMAP, options)`. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/modules/constants y https://raw.githubusercontent.com/adobedocs/uxp-photoshop/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md]
- `document.saveAs.png(entry, options, asCopy)` existe. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document]
- `app.open(entry)` reabre un archivo desde un File token UXP. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/photoshop]
- Estructura PNG: IHDR y pHYs; pHYs unit=1 significa metros. [VERIFICADO: https://www.w3.org/TR/PNG/]

## Supuestos

- `HALFTHRESHOLD` equivale al umbral 50 % sin tramado.
- `getData({chunky:true})` sobre un documento Bitmap devuelve bytes 0/255 de un componente.
- 300 dpi ≈ 11811 píxeles por metro en pHYs; el panel solo reporta el valor crudo.
- El descriptor `imageSize` por `batchPlay` sin remuestreo es un fallback no verificado en Context7; se usa solo si `documents.add` no respeta 300 dpi.

## Protocolo manual con el plugin mejorado

1. Cargar `spikes/a-png-1bit/` en UDT según `docs/spikes/GUIA-CARGA.md`.
2. Abrir Photoshop 2025; no hace falta tener un documento previo: el plugin crea uno propio de 120 × 80 px a 300 dpi en escala de grises.
3. Pulsar **Exportar y verificar**.
4. Elegir ruta de guardado en el diálogo.
5. El plugin debe reportar en el panel:
   - resolución y modo del documento creado;
   - patrón escrito con `putPixels`;
   - conversión a Bitmap con `HALFTHRESHOLD`;
   - número de píxeles distintos entre el archivo reabierto y el patrón original;
   - IHDR (depth y colorType) y pHYs (xPxPerM, yPxPerM, unit) del PNG;
   - resultado de `fs.writeFile` en `plugin-data:/`.
6. Pulsar **Copiar resultados** y pegar el texto completo en el ticket 01.

## Evidencia requerida

- Texto copiado del panel con todos los campos anteriores.
- Versión exacta de Photoshop y fecha.
- Si hay píxeles distintos, captura del documento reabierto.
- Si `documents.add` no respeta 300 dpi, registrar el resultado del fallback `imageSize`.

## Criterio para cerrar el spike

Solo con evidencia manual: 0 píxeles distintos, IHDR depth=1 y colorType=0, pHYs consistente con 300 dpi, y `fs.writeFile` con firma PNG válida. Sin eso, sigue pendiente.
