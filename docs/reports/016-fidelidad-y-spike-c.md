# Informe 016 — Evidencia, corrección del informe de fidelidad y Spike C

## Resumen

Se guardó íntegra la evidencia de los Spikes A y B en los tickets 01 y 02, con el análisis de que la fidelidad nunca se comparó realmente. Se corrigió el Spike A para imprimir **NO VERIFICADO** cuando no hay comparación, se extrajo el patrón a `pattern.js` compartido con Node, se añadió la base64 del PNG A2 al resumen y se separaron en A4 los tiempos de generación JS y de `putPixels`. Se instaló `pngjs` como devDependency y se dejó `scripts/verificar-fidelidad.js` con su comando documentado; la prueba con PNG sintético pasó, pero no hay base64 real del usuario, así que no se marca nada resuelto. Se creó el Spike C con cuatro variantes de cómputo de semitono, salida a archivo y comparación con Node. Se propusieron, sin ejecutar, el cambio de rol del codificador propio y la vía CMYK desde RGB.

## Archivos y commits

- `1bd8c26ea48a826ca7c52ba0f8516e2538563cfa` — `feat(spikes): add fidelity verifier and semitone benchmark spike`:
  - tickets 01 y 02,
  - `spikes/a-png-1bit/index.js`, `pattern.js`, `package.json`,
  - `spikes/c-semitono-rendimiento/*`,
  - `scripts/verificar-fidelidad.js`, `scripts/benchmark-semitono.js`,
  - `docs/analisis/002-propuestas-y-cmyk.md`,
  - `package.json`, `package-lock.json`.
- `docs/reports/016-fidelidad-y-spike-c.md` — este informe, en commit posterior también subido.

## Análisis registrado

- Receta A2 produce PNG 1-bit a 300 dpi a escala real: 4725×5906, IHDR depth=1/colorType=0, pHYs 11811 px/m; conversión 79 ms, `saveAs` 53 ms, PNG 20642 bytes. [VERIFICADO: evidencia del usuario]
- Fidelidad de píxeles **NO VERIFICADA**: el `0 de 9600` del informe anterior era un valor por defecto; `getPixels` no admite Bitmap. [VERIFICADO: evidencia del usuario]
- Coste de `getPixels` ≈ 12 ms fijos por llamada más ~0,6 s de carga útil; meseta desde 1024 px. Tesela por defecto propuesta **1024**, configurable. [VERIFICADO: ajuste sobre la evidencia; SUPUESTO: elección por memoria por tesela]
- Los 33 s de A4 parecen cálculo JS del patrón, no `putPixels` (Spike B escribe 30 teselas en ~0,4 s). [SUPUESTO: a medir; se separó el cronómetro en A4]
- Node benchmark (1024×1024, lpi 18, 45°, dpi 300, tono 0,5): `a_relleno_trivial` 25,3 ms, `b_am_directa` 460,3 ms, `c_matriz_precalculada` 427,3 ms e `d_incremental_fila` 457,4 ms; c y d idénticos a b. Extrapolación a 4 películas (111,623 MP): 2,7 s / 49,0 s / 45,5 s / 48,7 s respectivamente. [VERIFICADO: ejecución de `scripts/benchmark-semitono.js` en Node; SUPUESTO: extrapolación lineal]

## Decisiones y razón

- **NO VERIFICADO explícito**: se eliminó el `0 píxeles distintos` engañoso en línea y tabla. [VERIFICADO: código]
- **Patrón compartido**: `pattern.js` es CommonJS y se usa desde el plugin y desde Node; sub-package `type:commonjs` para que funcione con el root `type:module`. [VERIFICADO: UXP v6.5+ permite require relativo]
- **Base64 de A2**: bloque etiquetado `--- INICIO/FIN BASE64 PNG A2 ---` en el resumen; codificación base64 propia sin `Buffer`/`btoa`. [VERIFICADO: código]
- **A4 separado**: se mide `generación JS` y `putPixels` por separado. [VERIFICADO: código]
- **Verificador Node**: `pngjs` decodifica la base64 y compara contra `pattern.js`; comando documentado. Prueba sintética: 0/9600 diferencias, pero **no es evidencia del usuario**. [VERIFICADO: ejecución sintética]
- **Spike C**: mide (a) relleno trivial, (b) AM directa copiada de ticket 04, (c) matriz precalculada y (d) incremental por fila; exige que c y d sean idénticos bit a bit a b. Interfaz compacta y salida a `.txt`. [VERIFICADO: código + test]
- **WebAssembly/Web Workers**: Context7 no devolvió documentación que confirme su soporte en Photoshop UXP. No se usan. [SUPUESTO: soporte desconocido]
- **Propuestas no ejecutadas**: `docs/analisis/002-propuestas-y-cmyk.md` deja el codificador como respaldo si la fidelidad se verifica y evalúa CMYK desde RGB sin decidir ni tocar ADRs/botones experimentales. [VERIFICADO: alcance]

## Fuentes

### VERIFICADO

- PNG/IHDR/pHYs y evidencia del usuario en tickets 01 y 02.
- UXP v6.5+ permite rutas relativas en `require` — https://developer.adobe.com/photoshop/uxp/2022/uxp-api/changelog3-p
- `pngjs` decodifica PNG; `sync.read` expone `width/height/depth/colorType` y datos — documentación `/jimp-dev/pngjs3`.
- `src/core/halftone.js` y su test son la fuente canónica del semitono; `spikes/c-semitono-rendimiento/benchmark.test.mjs` fija que la copia sea idéntica.
- Context7 no encontró documentación de WebAssembly/Web Workers en UXP (búsqueda realizada).

### SUPUESTO

- Que la base64 real del usuario decodificará a 0/255 comparable con el patrón.
- Que la extrapolación lineal de Node a 4 películas sea representativa en UXP.
- Causa de los 33 s de A4 y elección de 1024 por memoria.
- Soporte de WebAssembly/Web Workers en UXP.

## Pruebas con salida completa

- `npm test` → `Test Files 5 passed`, `Tests 21 passed` (incluye el nuevo test que fija la copia del semitono contra `core`).
- Fidelidad sintética: `PNG decodificado: 120x80, depth=8, colorType=6`; `Píxeles distintos del patrón: 0 de 9600`; `FIDELIDAD VERIFICADA`. Aclaración: PNG sintético generado en Node, **no evidencia del usuario**.
- `node scripts/benchmark-semitono.js` → tabla Node indicada arriba; c/d `SÍ` idénticos a b.
- `node --check` sobre todos los JS nuevos → `syntax OK`; manifests → `JSON.parse OK`.
- Primer `gga run --no-cache` → `STATUS: FAILED`: semitono duplicado sin test, nombres `u/v/radio` sin unidad y fallback sobre `app.activeDocument`. Se corrigieron los tres; la ruta del import del test estaba mal y se ajustó.
- Segundo `gga run --no-cache` → `STATUS: PASSED`.
- `git commit` → hook GGA `STATUS: PASSED`, `17 files changed, 557 insertions(+), 35 deletions(-)`.
- `git push origin main` → `47114cb..1bd8c26 main -> main`.
- `git ls-remote origin` → `1bd8c26ea48a826ca7c52ba0f8516e2538563cfa`.
- No se ejecutó Photoshop: los números UXP del Spike C están pendientes.

## GGA real

El hook GGA real bloqueó el primer commit con tres defectos verificables (semitono duplicado sin test, unidades implícitas y fallback sobre el documento activo). Se corrigieron y el hook aprobó. Verificó además que la exención de `spikes/**` sigue acotada, que `core` tiene su semitono con test, que la copia del spike queda fijada por test y que las operaciones de píxeles siguen en lotes dentro de `executeAsModal`. No se usó `--no-verify`, no se reescribió historial y no hubo force-push.

## Riesgos y bloqueos

- Sin base64 real del usuario, la fidelidad sigue sin verificarse.
- Spike C sin ejecución en UXP: la comparación Node está lista, pero faltan tiempos reales de Photoshop.
- WebAssembly/Web Workers sin documentación: no se usarán.
- CMYK y 16 bits siguen sin medirse; las propuestas no cambiaron ADRs ni botones.
- El commit histórico `2e8dc40` sigue conteniendo el nombre real; a decisión del usuario.

## Registro en Engram

Entradas creadas como evidencia:

- `Evidencia y analisis de fidelidad registrada`
- `Pattern compartido y verificador Node con pngjs`
- `Spike C: benchmark de semitono con cuatro variantes`
- `Propuestas no ejecutadas: codificador y CMYK desde RGB`
- `Informe 016 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP desde https://github.com/guigerdts/ScreenPlus (commit `1bd8c26` o posterior).
2. Ejecutar A2, copiar el bloque base64 y correr `node scripts/verificar-fidelidad.js <archivo>`; pegar el resultado en el ticket 01.
3. Ejecutar A4 y el Spike C en Photoshop 2025; pegar medias/tiempos en sus tickets.
4. Decidir sobre las propuestas de `docs/analisis/002-propuestas-y-cmyk.md`; no se decidió nada sin aprobación.
