# Spike A — Exportar PNG 1-bit a 300 dpi

**Estado:** PENDIENTE. Hay evidencia de dos corridas, pero la conversión a Bitmap falló en ambas. No marcar como resuelto.

## Evidencia recibida

- Variante A: `changeMode(bitmapMode, {method: 'halfThreshold'})` → `NAPI API failure: Number expected`. [VERIFICADO: evidencia del usuario guardada en el ticket 01]
- Variante B: `changeMode(bitmapMode)` sin opciones → «La conversión especificada a modo de mapa de bits requiere opciones de conversión». [VERIFICADO: evidencia del usuario]
- `ChangeMode.BITMAP` y `BitmapConversionType.HALFTHRESHOLD` son **cadenas**: `bitmapMode` y `halfThreshold`. [VERIFICADO: evidencia del usuario]
- `saveAs.png` funciona y el archivo reabierto coincide con el patrón (0/9600 píxeles distintos), pero sin conversión a Bitmap esa comparación **no prueba 1-bit**. [VERIFICADO: evidencia del usuario]
- La causa de `Number expected` sigue sin explicación definitiva; el sospechoso es el tipo/valor de `method` o de `resolution`. [SUPUESTO]

## Hechos verificados en documentación

- `BitmapConversionOptions.method` es `BitmapConversionType`; `resolution` es **Number** con valor por defecto **72**. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md]
- La documentación no publica los valores numéricos de los enumerados `BitmapConversionType`/`ChangeMode`. [VERIFICADO: módulo constants de Adobe]
- IHDR contiene ancho, alto, profundidad de bits y tipo de color; pHYs contiene píxeles por metro y unidad (1 = metro). [VERIFICADO: https://www.w3.org/TR/PNG/]

## Variantes del plugin instrumentado

- **A1**: `method` sin `resolution` (ausente).
- **A2**: `method` + `resolution: 300` (presente, valor objetivo).
- **A3**: `method` + `resolution: 72` (presente, valor por defecto documentado).
- **B**: `changeMode(BITMAP)` sin opciones; prueba de control, fallo esperado.
- **A3 vía batchPlay**: descriptor `imageMode` con `mode` enumerado; SUPUESTO porque la forma exacta del descriptor no está documentada. [VERIFICADO: `batchPlay` acepta descriptores; SUPUESTO: este descriptor concreto]

Cada botón registra el tipo y valor de **todas** las opciones enviadas. Los resultados se acumulan entre variantes; **Copiar resultados** copia el bloque completo y **Guardar resultados en archivo** usa un selector para escribirlo como `.txt`. Toda ruta con nombre de usuario se sanitiza automáticamente a `<USUARIO>` antes de mostrarse o copiarse. [VERIFICADO: implementación del spike] El panel muestra siempre IHDR y pHYs decodificados, el modo y profundidad del documento antes de `saveAs` y del documento reabierto, y un resumen final con:

- ¿PNG de 1 bit? (depth=1 y colorType=0)
- ¿A cuántos dpi? (pHYs × 0,0254 si unit=1)
- ¿Cuántos píxeles difieren del patrón?

## Protocolo

1. Cargar `spikes/a-png-1bit/` según `docs/spikes/GUIA-CARGA.md`.
2. Ejecutar A1, A2 y A3, cada una con un archivo de salida distinto.
3. Ejecutar B como control.
4. Copiar los cuatro resúmenes y pegarlos en el ticket 01.

## Criterio para cerrar

Solo con evidencia del usuario: alguna variante termina `[OK]` en la conversión, IHDR depth=1/colorType=0, pHYs consistente con 300 dpi y píxeles distintos documentados. Sin eso, sigue pendiente.

## Verificación en Node (sin Photoshop)

1. Ejecutar la variante A2 en el panel y copiar el bloque entre `--- INICIO BASE64 PNG A2 ---` y `--- FIN BASE64 PNG A2 ---`.
2. Pegar ese bloque en `base64-a2.txt` (fuera del repo o en un path ignorado).
3. Ejecutar:

```bash
node scripts/verificar-fidelidad.js base64-a2.txt
```

También funciona con stdin: `cat base64-a2.txt | node scripts/verificar-fidelidad.js`.

El script usa `pngjs` (devDependency) y `spikes/a-png-1bit/pattern.js`. Sin base64 real del usuario **no se marca nada resuelto**. El patrón está en `pattern.js`, compartido por el plugin y Node. [VERIFICADO: implementación]
