# 01: Spike A — exportar PNG 1-bit a 300 dpi desde UXP

**What to build:** Evidencia manual de que UXP puede producir una Película PNG 1-bit positiva a 300 dpi desde Photoshop 2025, siguiendo el protocolo de `docs/spikes/A-export-1bit-png.md`.

**Blocked by:** None (can start immediately)

**Status:** pendiente — evidencia recibida, sin conversión a Bitmap; no marcar resuelto.

## Evidencia del usuario (íntegra, ruta sanitizada)

Nota: la única ruta con nombre real se sustituyó por `C:\Users\<USUARIO>\...`. El resto del texto está sin cambios.

### Variante A

```
Variante A — diagnóstico paso a paso
ChangeMode.BITMAP: valor=bitmapMode, typeof=string
BitmapConversionType.HALFTHRESHOLD: valor=halfThreshold, typeof=string
→ seleccionar archivo de salida
[OK] seleccionar archivo de salida (19931 ms)
→ crear documento
   width: valor=120, typeof=number, Number.isFinite=true
   height: valor=80, typeof=number, Number.isFinite=true
   resolution: valor=300, typeof=number, Number.isFinite=true
   mode: valor=grayscaleMode, typeof=string
[OK] crear documento (76 ms)
Documento: 120x80 px, 300 dpi, modo=grayscaleMode
→ crear imageData
   width: valor=120, typeof=number, Number.isFinite=true
   height: valor=80, typeof=number, Number.isFinite=true
   components: valor=1, typeof=number, Number.isFinite=true
[OK] crear imageData (0 ms)
→ putPixels
   documentID: valor=95, typeof=number, Number.isFinite=true
   layerID: valor=1, typeof=number, Number.isFinite=true
   targetBounds.left: valor=0, typeof=number, Number.isFinite=true
   targetBounds.top: valor=0, typeof=number, Number.isFinite=true
[OK] putPixels (1 ms)
→ convertir a Bitmap (variante A)
   mode: valor=bitmapMode, typeof=string
   method: valor=halfThreshold, typeof=string
[ERROR] convertir a Bitmap (variante A): NAPI API failure: Number expected
   stack: Error: NAPI API failure: Number expected
→ saveAs.png
   asCopy: valor=true, typeof=boolean
Archivo: C:\Users\<USUARIO>\Pictures\photoshop\screenplus-spike-a.png
[OK] saveAs.png (80 ms)
→ reabrir archivo
[OK] reabrir archivo (131 ms)
→ getPixels y comparación
   documentID: valor=100, typeof=number, Number.isFinite=true
   sourceBounds.width: valor=120, typeof=number, Number.isFinite=true
   sourceBounds.height: valor=80, typeof=number, Number.isFinite=true
   componentSize: valor=8, typeof=number, Number.isFinite=true
Píxeles distintos del patrón: 0 de 9600
[OK] getPixels y comparación (4 ms)
→ leer IHDR y pHYs
   format: valor=storage.formats.binary, typeof=string
byteLength leído: valor=2074, typeof=number, Number.isFinite=true
[OK] leer IHDR y pHYs (1 ms)
→ fs.writeFile de respaldo
   ruta: valor=plugin-data:/spike-a-fs.png, typeof=string
bytes escritos: valor=2074, typeof=number, Number.isFinite=true
[OK] fs.writeFile de respaldo (2 ms)
RESUMEN
1. seleccionar archivo de salida: OK
2. crear documento: OK
3. crear imageData: OK
4. putPixels: OK
5. convertir a Bitmap (variante A): ERROR — NAPI API failure: Number expected
6. saveAs.png: OK
7. reabrir archivo: OK
8. getPixels y comparación: OK
9. leer IHDR y pHYs: OK
10. fs.writeFile de respaldo: OK
Total: 9 OK, 1 ERROR
SPIKE PENDIENTE: pegar este texto en .scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md
```

### Variante B

```
Variante B — diagnóstico paso a paso
ChangeMode.BITMAP: valor=bitmapMode, typeof=string
BitmapConversionType.HALFTHRESHOLD: valor=halfThreshold, typeof=string
→ seleccionar archivo de salida
[OK] seleccionar archivo de salida (15493 ms)
→ crear documento
   width: valor=120, typeof=number, Number.isFinite=true
   height: valor=80, typeof=number, Number.isFinite=true
   resolution: valor=300, typeof=number, Number.isFinite=true
   mode: valor=grayscaleMode, typeof=string
[OK] crear documento (79 ms)
Documento: 120x80 px, 300 dpi, modo=grayscaleMode
→ crear imageData
   width: valor=120, typeof=number, Number.isFinite=true
   height: valor=80, typeof=number, Number.isFinite=true
   components: valor=1, typeof=number, Number.isFinite=true
[OK] crear imageData (1 ms)
→ putPixels
   documentID: valor=85, typeof=number, Number.isFinite=true
   layerID: valor=1, typeof=number, Number.isFinite=true
   targetBounds.left: valor=0, typeof=number, Number.isFinite=true
   targetBounds.top: valor=0, typeof=number, Number.isFinite=true
[OK] putPixels (2 ms)
→ convertir a Bitmap (variante B)
   mode: valor=bitmapMode, typeof=string
   method: valor=(sin opciones), typeof=string
[ERROR] convertir a Bitmap (variante B): La conversión especificada a modo de mapa de bits requiere opciones de conversión.
   stack: Error: La conversión especificada a modo de mapa de bits requiere opciones de conversión. |     at Document.changeMode (uxp://uxp-internal/ps-app.js:1:246397) |     at convertirBitmap (index.js:139:36) |     at index.js:243:15 |     at paso (index.js:49:25) |     at core.executeAsModal.commandName (index.js:242:13)
→ saveAs.png
   asCopy: valor=true, typeof=boolean
Archivo: C:\Users\<USUARIO>\Pictures\photoshop\screenplus-spike-a.png
[OK] saveAs.png (85 ms)
→ reabrir archivo
[OK] reabrir archivo (6025 ms)
→ getPixels y comparación
   documentID: valor=81, typeof=number, Number.isFinite=true
   sourceBounds.width: valor=120, typeof=number, Number.isFinite=true
   sourceBounds.height: valor=80, typeof=number, Number.isFinite=true
   componentSize: valor=8, typeof=number, Number.isFinite=true
Píxeles distintos del patrón: 0 de 9600
[OK] getPixels y comparación (4 ms)
→ leer IHDR y pHYs
   format: valor=storage.formats.binary, typeof=string
byteLength leído: valor=2074, typeof=number, Number.isFinite=true
[OK] leer IHDR y pHYs (1 ms)
→ fs.writeFile de respaldo
   ruta: valor=plugin-data:/spike-a-fs.png, typeof=string
bytes escritos: valor=2074, typeof=number, Number.isFinite=true
[OK] fs.writeFile de respaldo (2 ms)
RESUMEN
1. seleccionar archivo de salida: OK
2. crear documento: OK
3. crear imageData: OK
4. putPixels: OK
5. convertir a Bitmap (variante B): ERROR — La conversión especificada a modo de mapa de bits requiere opciones de conversión.
6. saveAs.png: OK
7. reabrir archivo: OK
8. getPixels y comparación: OK
9. leer IHDR y pHYs: OK
10. fs.writeFile de respaldo: OK
Total: 9 OK, 1 ERROR
SPIKE PENDIENTE: pegar este texto en .scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md
```

## Análisis breve

- `ChangeMode.BITMAP` y `BitmapConversionType.HALFTHRESHOLD` son **cadenas** (`bitmapMode`, `halfThreshold`). [VERIFICADO: evidencia del usuario]
- La variante B falla con «requiere opciones de conversión», tal como se esperaba al llamar `changeMode` sin `options`. [VERIFICADO: evidencia del usuario]
- La variante A falla con `NAPI API failure: Number expected`. Sigue **sin explicación definitiva**: el sospechoso es el tipo/valor de `method` o la ausencia de `resolution`, pero no hay evidencia que lo confirme. [SUPUESTO]
- `saveAs.png` funciona en ambas variantes y el archivo reabierto coincide con el patrón (0 de 9600 píxeles distintos), **pero la conversión a Bitmap falló**: esa comparación no prueba 1-bit. [VERIFICADO: evidencia del usuario + código]
- El PNG pesa 2074 bytes y se escribe también en `plugin-data:/spike-a-fs.png`. [VERIFICADO: evidencia del usuario]

## Criterio para cerrar

Sigue pendiente hasta que la conversión a Bitmap termine `[OK]`, el IHDR reporte depth=1 y colorType=0, y pHYs sea consistente con 300 dpi.
