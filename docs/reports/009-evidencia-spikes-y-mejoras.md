# Informe 009 — Evidencia de los Spikes A y B y mejoras

## Resumen

Se guardó íntegra la evidencia de las dos corridas del Spike A (A y B) y la nueva corrida del Spike B en escala de grises 8 bits, con la ruta `C:\Users\GuillermoBarros\...` sustituida por `C:\Users\<USUARIO>\...`. Se escaneó todo el historial en busca de rutas `C:\Users\` y `C:/Users/` —sin coincidencias—. Se analizó que la variante B falla como se esperaba, que los enumerados son cadenas y que el `Number expected` original sigue sin explicarse. Se amplió el Spike A con tres variantes de `resolution`, salida IHDR/pHYs siempre visible y resumen claro; se amplió el Spike B borrando la capa de prueba y midiendo memoria libre antes/después. Ningún spike se marcó resuelto.

## Archivos y commits

- `25865f4bd33c34874c9178bc5f4e36282de1d607` — `fix(spikes): reflect evidence and clarify PNG diagnostics`; incluye:
  - `.scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md` (evidencia A y B + análisis),
  - `.scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md` (evidencia de gris 8 + análisis),
  - `spikes/a-png-1bit/index.js`, `index.html`,
  - `spikes/b-teselas/index.js`,
  - `docs/spikes/A-export-1bit-png.md`.
- `docs/reports/009-evidencia-spikes-y-mejoras.md` — este informe, en commit posterior también subido.

## Decisiones y razón

- **Sanitización**: solo se sustituyó el nombre de usuario real en la ruta del archivo de salida; el resto del texto quedó sin cambios.
- **Variante B**: su error «requiere opciones de conversión» es el comportamiento esperado al llamar `changeMode` sin `options`; no aporta una corrección. [VERIFICADO: evidencia]
- **Enumerados como cadenas**: `bitmapMode` y `halfThreshold` son `typeof=string`. [VERIFICADO: evidencia]
- **`Number expected`**: sigue sin explicación definitiva; el panel ahora prueba `resolution` ausente, 300 y 72, y registra tipo/valor de cada opción. [SUPUESTO: causa localizada en las opciones de conversión]
- **Comparación de píxeles**: 0/9600 diferencias no prueba 1-bit porque la conversión falló en ambas corridas. [VERIFICADO: evidencia + código]
- **IHDR/pHYs siempre visibles**: se decodifican e imprimen ancho, alto, profundidad, tipo de color, píxeles por metro y unidad, con estado OK/error.
- **Resumen claro**: línea de «¿PNG de 1 bit?», dpi calculado desde pHYs y píxeles distintos.
- **Spike B**: se crea y borra una capa por tamaño (`Layer.delete()`, documentado) y se mide `os.freemem()` antes y después para aislar la caída de ~2,8 GB. [VERIFICADO: documentación Adobe/UXP + evidencia]
- **Sin resolución**: los spikes siguen pendientes; hace falta una conversión `[OK]` y evidencia de RGB/CMYK/16 bits.

## Fuentes

### VERIFICADO

- Escaneo: `git log --all -p | grep -i 'C:\\Users\\'` y variante `C:/Users/` → `SIN COINCIDENCIAS` en ambos.
- `BitmapConversionOptions.resolution` es `number`, default 72 — https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md
- `Layer.delete()` existe (min 23.0) — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/layer
- IHDR/pHYs y unidad 1 = metro — https://www.w3.org/TR/PNG/
- `os.freemem()`/`os.totalmem()` documentados — https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/os/OS.md
- Evidencia del usuario guardada en los tickets 01 y 02.

### SUPUESTO

- Causa exacta de `Number expected` (tipo de `method` o `resolution`).
- Valor numérico correcto de `BitmapConversionType.HALFTHRESHOLD`: la documentación no lo publica.
- La caída de memoria libre procede de caché de Photoshop/buffers; no se fuerza GC.
- Que los typed array de `getData` siguen válidos tras `dispose()`.

## Pruebas con salida completa

- `grep` de rutas `C:\Users\` y `C:/Users/` en todo el historial → `SIN COINCIDENCIAS` en ambos comandos.
- `node --check` sobre ambos `index.js` → `syntax OK`.
- Primer `gga run --no-cache` → `STATUS: FAILED`: el Spike A creaba varios estados de historial (`putPixels`, `changeMode`, `saveAs`). Se corrigió con `hostControl.suspendHistory/resumeHistory`.
- Segundo `gga run --no-cache` → `STATUS: PASSED`, verificó modal único, lotes `imaging`, capas nuevas, unidades explícitas y sin red.
- `git commit -m "fix(spikes): reflect evidence and clarify PNG diagnostics"` → hook GGA `STATUS: PASSED`, `6 files changed, 330 insertions(+), 88 deletions(-)`.
- `git push origin main` → `9eb1f04..25865f4 main -> main`.
- `git ls-remote origin` → `25865f4bd33c34874c9178bc5f4e36282de1d607`.
- No se ejecutaron los plugins: requieren el usuario en Photoshop 2025.

## GGA real

El hook GGA real volvió a bloquear un commit por un defecto verificable: historial múltiple en el Spike A. Se agrupó con `suspendHistory`/`resumeHistory` y se aprobó. El hook también confirmó que la ruta sanitizada no introdujo secretos y que ambos archivos siguen fuera de `src/`, con exención documentada. No se usó `--no-verify` ni force-push.

## Riesgos y bloqueos

- Repo público: la evidencia se sanitizó antes de guardarla; el escaneo de historial no encontró rutas de usuario.
- El Spike A no está resuelto: depende de que alguna variante logre `changeMode [OK]` y muestre IHDR depth=1/colorType=0.
- El Spike B no está resuelto: faltan RGB 8, CMYK 8 y gris 16; la caída de memoria queda documentada pero sin causa confirmada.
- La conversión `pHYs × 0,0254` para mostrar dpi vive en el spike; si se promueve a producto debe migrar a `core` con test.

## Registro en Engram

Entradas creadas como evidencia:

- `Evidencia Spike A y B registrada con sanitización`
- `Spike A: variantes de resolution y resumen 1-bit`
- `Spike B: capa borrada y memoria por prueba`
- `Informe 009 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP actualizado desde https://github.com/guigerdts/ScreenPlus (commit `25865f4` o posterior).
2. Ejecutar A1, A2 y A3 del Spike A y pegar los tres resúmenes en el ticket 01.
3. Ejecutar el Spike B en RGB 8, CMYK 8 y gris 16 tras seguir `docs/spikes/MODOS.md`, y pegar el resumen en el ticket 02.
4. Solo con esa evidencia se decide si los spikes pasan; no se marcan resueltos antes.
