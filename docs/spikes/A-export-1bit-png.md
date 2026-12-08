# Spike A — Exportar PNG 1-bit a 300 dpi

**Estado:** PENDIENTE. El usuario ejecutó una versión anterior y obtuvo un error; esta versión instrumenta todos los pasos para identificarlo. No marcar como resuelto.

## Evidencia del usuario

```
Documento creado: 120x80 px, 300 dpi, modo=grayscaleMode
Patrón escrito con imaging.putPixels.
ERROR: Error: NAPI API failure: Number expected
```

La creación del documento y `putPixels` funcionaron. [VERIFICADO: texto del usuario]

## Hipótesis

El error ocurre en el paso siguiente a `putPixels`: `changeMode(BITMAP, {method: BitmapConversionType.HALFTHRESHOLD})`. [SUPUESTO: se deduce del orden del código; el panel con etiquetas lo confirmará o lo corregirá]

## Tipos verificados en documentación oficial

- `imaging.getPixels` → `componentSize` es **Number** (-1, 8, 16 o 32); `sourceBounds` usa números `left/top/width/height`. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging]
- `PhotoshopImageData.getData({chunky})` → `chunky` es **Boolean**; devuelve `Promise<Uint8Array|Uint16Array|Float32Array>` según `componentSize`. [VERIFICADO: misma fuente]
- `Document.changeMode(mode, options?)` → `mode` es `ChangeMode`; `options` es `BitmapConversionOptions`. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document]
- `BitmapConversionOptions.method` es `BitmapConversionType`; `resolution` es **Number**; `HALFTHRESHOLD` existe como enumerado. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/modules/constants y https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md]
- La documentación lista los nombres de los enumerados pero **no publica sus valores numéricos**. [VERIFICADO: misma fuente] Por eso el panel imprime `typeof` y `Number.isFinite` de cada constante y ofrece dos variantes.
- `saveAs.png(entry, options, asCopy)` → `entry` es File, `asCopy` es Boolean. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document]
- `batchPlay` acepta descriptores con `_obj` y valores tipados. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/batchplay]

## Protocolo con el plugin instrumentado

1. Cargar `spikes/a-png-1bit/` con `docs/spikes/GUIA-CARGA.md`.
2. Pulsar **Ejecutar A** (conversión con `HALFTHRESHOLD`) en un documento de prueba cualquiera; el plugin crea su propio documento.
3. Pulsar **Ejecutar B** (conversión sin opciones) sobre otro documento o repitiendo; ambas variantes tienen botón separado.
4. Cada paso muestra en el panel: etiqueta, `[OK]` o `[ERROR]`, mensaje, stack, y los valores/tipos de los argumentos numéricos (`typeof` y `Number.isFinite`).
5. Un fallo no detiene los pasos siguientes siempre que se puedan ejecutar: se intenta guardar, reabrir, leer píxeles y leer metadatos.
6. Pulsar **Copiar resultados** y pegar el resumen completo en el ticket 01.

## Evidencia requerida

- Resumen de la variante A y de la variante B, sin recortar.
- Los valores impresos para `ChangeMode.BITMAP` y `BitmapConversionType.HALFTHRESHOLD` (valor y `typeof`).
- El paso exacto donde aparece `Number expected` y su stack.
- IHDR (depth y colorType) y pHYs del PNG resultante, si se produce.

## Criterio para cerrar

Solo con evidencia del usuario: identificar el paso, confirmar que la corrección funciona en Photoshop 2025, 0 píxeles distintos del patrón, IHDR depth=1/colorType=0 y pHYs consistente con 300 dpi. Sin eso, sigue pendiente.
