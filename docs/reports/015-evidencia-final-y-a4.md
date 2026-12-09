# Informe 015 — Evidencia final de los spikes y A4

## Resumen

Se guardó íntegra la evidencia del usuario en los tickets 01 y 02. El Spike A confirmó que `resolution` es obligatorio en la práctica, que A2 produce PNG 1-bit a 300 dpi (IHDR depth 1, colorType 0, pHYs 11811 px/m) y que la fidelidad de píxeles sigue sin verificarse porque `getPixels` no admite Bitmap. Se agregó la variante A4 con nombre de archivo por variante, patrón más exigente, intento de verificación de fidelidad vía duplicado a GRAYSCALE y prueba a escala real con patrón por teselas de 1024. El Spike B incorporó 2048, 4096 y lectura completa en una sola llamada, y corrigió el contador de lecturas por repetición. Se propuso, **sin ejecutar**, la actualización del ticket 16 y del ADR 0009. Ningún spike se marcó resuelto.

## Archivos y commits

- `85e89a8c6ee6802fdf403f4c430c9e1923df71e1` — `feat(spikes): record evidence and add A4 plus wider tile sweep`:
  - tickets 01 y 02,
  - `spikes/a-png-1bit/index.js`, `index.html`,
  - `spikes/b-teselas/index.js`,
  - `docs/propuestas/001-via-nativa-y-ticket-16.md`.
- `docs/reports/015-evidencia-final-y-a4.md` — este informe, en commit posterior también subido.

## Análisis registrado

- `resolution` es obligatorio en la práctica: A1 falla sin él y A2/A3 terminan OK; la documentación lo lista con default 72, pero el runtime exige opciones explícitas. [VERIFICADO: evidencia + BitmapConversionOptions de Adobe]
- La receta A2 produce PNG 1-bit a 300 dpi. [VERIFICADO: IHDR/pHYs]
- La fidelidad de píxeles NO está verificada: `getPixels` sobre Bitmap falla con «source color space (bitmap) is not supported». [VERIFICADO: evidencia]
- El coste por llamada de `getPixels` es aproximadamente constante (13,42 / 14,18 / 19,90 ms) y domina frente al tamaño de tesela. [VERIFICADO: aritmética sobre la evidencia]
- Los deltas de memoria son erráticos (−823 MB a +833 MB) y no atribuibles al plugin. [SUPUESTO]
- BP es un no-op silencioso: dice OK pero no convierte. [VERIFICADO: evidencia]

## Decisiones y razón

- **Nombre por variante**: cada PNG y cada `.txt` llevan el sufijo de variante; se acabó la sobrescritura. [VERIFICADO: código]
- **Patrón exigente**: bordes, líneas de 1 px, cuadrícula y bloque de punteado regular, con valores SOLO 0 y 255. [VERIFICADO: código]
- **Resolución del documento**: A2/A3 y A4 usan `doc.resolution`, no una constante. [VERIFICADO: código]
- **Fidelidad**: se duplica el documento y se intenta `changeMode(GRAYSCALE)` para leer píxeles; la documentación no define `GrayscaleConversionOptions`, por eso el intento está marcado SUPUESTO y hay una vía alternativa documentada (decodificar PNG con librería de desarrollo del ticket 16). [VERIFICADO: límites de la documentación]
- **Escala real**: A4 crea 4725×5906 gris 8 a 300 ppp, escribe el patrón en teselas de 1024, convierte con `resolution=doc.resolution`, guarda y reporta tiempos, tamaño, IHDR y pHYs. Sin evidencia del usuario todavía. [SUPUESTO: implementado, no ejecutado]
- **Spike B**: 2048, 4096 y lectura completa en una llamada; contador reiniciado por repetición; se informa tiempo por llamada, bytes por tesela y memoria libre. [VERIFICADO: código]
- **Propuesta no ejecutada**: `docs/propuestas/001-via-nativa-y-ticket-16.md` sugiere hacer de A2 la vía principal si fidelidad y escala pasan, con el codificador propio como respaldo, y quitar la dependencia `o 16` de 08a. No se tocó ticket 16, ADR 0009 ni 08a. [VERIFICADO: alcance]

## Fuentes

### VERIFICADO

- BitmapConversionOptions.resolution existe y Adobe documenta default 72 — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/objects/conversionoptions/bitmapconversionoptions
- `Document.changeMode` solo documenta opciones para Bitmap/Indexed; no hay GrayscaleConversionOptions documentada — misma fuente.
- `getPixels` tiene `colorSpace` opcional pero la documentación consultada no enumera BITMAP como soportado — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `Document.close(saveOptions)` y `SaveOptions.DONOTSAVECHANGES` — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document
- Evidencia del usuario guardada en los tickets 01 y 02.

### SUPUESTO

- Que `changeMode(GRAYSCALE)` sin opciones permita leer píxeles tras Bitmap.
- Que la prueba a escala real termine sin errores de memoria; no hay ejecución del usuario.
- Que la vía nativa A2 deba reemplazar al codificador propio; propuesta condicionada, sin decidir.
- Atribución de los deltas de memoria al plugin.

## Pruebas con salida completa

- Evidencia A y B del usuario guardada íntegra en los tickets; rutas ya sanitizadas.
- Cálculo de coste por llamada: 6119/456≈13,42 ms; 1701/120≈14,18 ms; 597/30≈19,90 ms. [VERIFICADO: aritmética]
- `node --check` sobre ambos `index.js` → `syntax OK`; `grep DEFAULT_RESOLUTION_DPI` → `sin constante obsoleta`.
- Primer `gga run --no-cache` → `STATUS: PASSED` pero con observación funcional: `now()` no existía en el Spike A y A4 habría fallado con `ReferenceError`. Se agregó `now()` con `Date.now()` y se volvió a ejecutar.
- Segundo `gga run --no-cache` → `STATUS: PASSED`, sin bloqueos; observaciones no bloqueantes sobre duplicación de conversión dpi y A2/A3 idénticas.
- `git commit` → hook GGA `STATUS: PASSED`, `6 files changed, 264 insertions(+), 18 deletions(-)`.
- `git push origin main` → `96727b7..85e89a8 main -> main`.
- `git ls-remote origin` → `85e89a8c6ee6802fdf403f4c430c9e1923df71e1`.
- No se ejecutó Photoshop: A4 y los nuevos tamaños del Spike B están sin evidencia del usuario.

## GGA real

El hook GGA real detectó un defecto funcional que `node --check` no veía: una llamada a `now()` sin definir en el Spike A. Se corrigió y el hook aprobó el cambio. También verificó que la exención de `spikes/**` sigue acotada, que los lotes siguen siendo `imaging`, que las mutaciones están en `executeAsModal` con un solo historial y que no hay red ni binarios. No se usó `--no-verify`, no se reescribió historial y no hubo force-push.

## Riesgos y bloqueos

- A4 no tiene evidencia: faltan tiempos, tamaño del PNG, IHDR y pHYs reales.
- La fidelidad sigue sin verificarse; depende de que `changeMode(GRAYSCALE)` funcione o de la vía alternativa del ticket 16.
- CMYK y 16 bits siguen sin medirse de forma segura.
- Los deltas de memoria del Spike B son erráticos y no atribuibles.
- La propuesta de ticket 16/ADR 0009 no se ejecutó; requiere aprobación.

## Registro en Engram

Entradas creadas como evidencia:

- `Evidencia final de Spike A y Spike B registrada`
- `A4: receta nativa, patron exigente y escala real`
- `Spike B: tamaños 2048/4096 y lectura completa`
- `Propuesta no ejecutada: via nativa y ticket 16`
- `Informe 015 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP desde https://github.com/guigerdts/ScreenPlus (commit `85e89a8` o posterior).
2. Ejecutar A4 y pegar tiempos, tamaño del PNG, IHDR y pHYs en el ticket 01.
3. Ejecutar el Spike B en gris 8 y RGB 8 con los nuevos tamaños y la lectura completa, y pegar el resumen en el ticket 02.
4. Decidir sobre la propuesta de `docs/propuestas/001-via-nativa-y-ticket-16.md`; no se decidió nada sin su aprobación.
