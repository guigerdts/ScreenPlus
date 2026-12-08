# Informe 007 — Corrección del error del Spike A

## Resumen

Se instrumentó `spikes/a-png-1bit/` para ejecutar cada paso con etiqueta propia, `[OK]/[ERROR]`, mensaje, stack y valores/tipos de los argumentos numéricos (`typeof` y `Number.isFinite`). Se revisaron los tipos exactos en documentación oficial de Adobe y se ofrecen dos variantes de la conversión a Bitmap con botones separados: A usa `BitmapConversionType.HALFTHRESHOLD`, B llama a `changeMode(BITMAP)` sin opciones. Un fallo no detiene los pasos siguientes siempre que sean ejecutables. El spike sigue pendiente: hace falta la evidencia del usuario desde Photoshop 2025.

## Archivos y commits

- `f129fb8001b4f2b73bbe8c7535dbed3871906971` — `fix(spike-a): instrument steps and add two bitmap variants`; incluye `spikes/a-png-1bit/index.html`, `index.js` y `docs/spikes/A-export-1bit-png.md`. Push a `origin/main`.
- `docs/reports/007-spike-a-number-expected.md` — este informe, en un commit posterior también subido.

## Decisión y justificación

- **No asumir el valor del enumerado.** La documentación lista `BitmapConversionType.HALFTHRESHOLD` pero no publica su valor numérico; el panel imprime valor y `typeof` de las constantes y ofrece dos variantes para que el usuario decida con evidencia.
- **Hipótesis, no veredicto:** el error apareció después de `putPixels`; el paso siguiente en el código es la conversión a Bitmap. Queda marcado como SUPUESTO hasta que el resumen del panel lo confirme.
- **Diagnóstico sobre adivinanza:** cada paso registra etiqueta, estado, mensaje, stack y argumentos numéricos, para que `Number expected` pueda atribuirse a una llamada concreta.
- **Continuidad:** si falla la conversión, se intentan `saveAs`, relectura, `getPixels`, IHDR/pHYs y `fs.writeFile`; solo se omiten pasos cuya entrada no existe.
- **Spike no resuelto:** se actualizó el protocolo, pero no se marca cerrado.

## Fuentes

### VERIFICADO

- `imaging.getPixels`: `componentSize` es Number (-1, 8, 16, 32); `sourceBounds` usa left/top/width/height numéricos — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `PhotoshopImageData.getData({chunky})`: `chunky` es Boolean y devuelve `Promise<Uint8Array|Uint16Array|Float32Array>` — misma fuente.
- `Document.changeMode(mode, options?)`: `mode` es `ChangeMode`, `options` es `BitmapConversionOptions` — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document
- `BitmapConversionOptions.method` es `BitmapConversionType`; `resolution` es Number; `HALFTHRESHOLD` existe como enumerado — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/modules/constants y https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md
- `saveAs.png(entry, options, asCopy)`: `entry` es File y `asCopy` Boolean — Document.saveAs, misma referencia.
- Salidas de GGA y git reproducidas abajo.

### SUPUESTO

- Que el paso que lanza `Number expected` sea la conversión a Bitmap; se deduce del orden del código y del texto del usuario.
- Que `BitmapConversionType.HALFTHRESHOLD` corresponda a un umbral 50 % sin trama.
- El valor numérico concreto de los enumerados `ChangeMode` y `BitmapConversionType`: la documentación no lo publica.
- Que la variante B (sin opciones) sirva como prueba de control; no produce necesariamente umbral 50 %.

## Pruebas con salida completa

- `node --check spikes/a-png-1bit/index.js` → `syntax OK`.
- `gga run --no-cache` sobre el spike → `STATUS: PASSED`, `✅ CODE REVIEW PASSED`; verificó modal único, operaciones en lotes, unidades explícitas y exención acotada de `require()`.
- `git commit -m "fix(spike-a): instrument steps and add two bitmap variants"` → hook GGA `STATUS: PASSED`, `3 files changed, 226 insertions(+), 128 deletions(-)`.
- `git push origin main` → `fc51c0c..f129fb8 main -> main`.
- `git ls-remote origin` → `f129fb8001b4f2b73bbe8c7535dbed3871906971` en `HEAD` y `refs/heads/main`.
- No se ejecutó el plugin en Photoshop: requiere el usuario y su evidencia manual.

## GGA real

El hook GGA real revisó el `index.js` del spike con proveedor `opencode` y reglas `AGENTS.md` y aprobó el commit. Confirmó que el archivo vive en `spikes/`, que la exención de CommonJS está documentada y acotada, que todos los pasos de Photoshop están dentro de `executeAsModal` y que no hay cálculos de dominio fuera de `core`. No se usó `--no-verify`.

## Riesgos y bloqueos

- El diagnóstico definitivo depende de que el usuario ejecute las dos variantes y pegue el resumen; hasta entonces el paso culpable sigue siendo SUPUESTO.
- La variante B puede producir una conversión por defecto distinta del umbral 50 %; sirve para aislar el error, no como solución final.
- GGA observó que la comparación de píxeles contra el patrón original puede reportar diferencias después de umbralizar; es diagnóstica, no una métrica de fidelidad.
- El spike sigue pendiente y no se marcó resuelto.

## Registro en Engram

Entradas creadas como evidencia:

- `Spike A instrumentado con etiquetas y dos variantes`
- `Diagnóstico de Number expected en Spike A`
- `Informe 007 registrado`

## Qué debe hacer el usuario

1. Volver a descargar el ZIP desde https://github.com/guigerdts/ScreenPlus (commit `f129fb8` o posterior).
2. Cargar `spikes/a-png-1bit` con `docs/spikes/GUIA-CARGA.md`.
3. Pulsar **Ejecutar A** y luego **Ejecutar B**, copiar ambos resúmenes y pegarlos en el ticket 01.
4. Con esa evidencia se identifica el paso exacto y se aplica la corrección definitiva; recién entonces se decide si el spike pasa.
