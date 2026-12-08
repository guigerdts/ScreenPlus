# Informe 008 — Evidencia del Spike B y ampliación

## Resumen

Se guardó íntegra la evidencia del usuario en el ticket 02, se analizó la cuadrícula de teselas y se documentó que la prueba de costura actual es débil. Se amplió `spikes/b-teselas`: el cronómetro confirmadamente incluye `getPixels` **y** `getData`, se libera cada `PhotoshopImageData` con `dispose`, se mide la escritura por teselas en una capa nueva, se detecta el modo del documento (RGB 8, CMYK 8, gris 16) y se usa `os.freemem/totalmem` como memoria del sistema. El resumen acumula una tabla por modo y tamaño. El spike sigue pendiente: falta la nueva evidencia del usuario.

## Archivos y commits

- `8fb4a93e9923e5a4ea02550ad5eaac8558000eb9` — `fix(spike-b): suspend history and measure tiled writes`; incluye:
  - `.scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md` (evidencia íntegra y análisis),
  - `spikes/b-teselas/index.js`, `index.html`,
  - `docs/spikes/MODOS.md` (instrucciones de conversión de modo),
  - más el commit anterior documental del ticket 02.
- `docs/reports/008-spike-b-evidencia-y-escritura.md` — este informe, en commit posterior también subido.

## Decisiones y razón

- **Evidencia sin editar**: se pegó el texto del usuario tal cual en el ticket 02; el análisis va aparte.
- **Hipótesis de tesela 512 px** propuesta en el ticket como constante configurable, marcada SUPUESTO hasta evidencia de escritura y CMYK.
- **Cronómetro correcto**: `readTile` awaits `getPixels` y `getData` antes de devolver; el temporizador del bucle envuelve toda la llamada, por lo que mide la copia real de bytes. [VERIFICADO: código y documentación]
- **Liberación explícita**: `PhotoshopImageData.dispose()` se llama para cada lectura, franja de costura e imagen de escritura; documentado por Adobe para reducir memoria antes del GC.
- **Un solo historial**: `hostControl.suspendHistory` / `resumeHistory(suspensionID, true)` agrupan creación de capa y todos los `putPixels` en un estado. El primer intento usó `commandName` por tesela y GGA lo bloqueó; se corrigió.
- **Un botón con detección de modo**: en lugar de tres botones, el panel lee `doc.mode` y `doc.bitsPerChannel` e informa RGB/CMYK/gris con 8 o 16 bits. El usuario cambia el modo en Photoshop y vuelve a medir.
- **Memoria**: no hay API documentada de heap del plugin; se usa `os.freemem()`/`os.totalmem()`, que sí está documentada, y se etiqueta como memoria del sistema.

## Fuentes

### VERIFICADO

- `PhotoshopImageData.dispose()` libera datos y reduce memoria antes del GC — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `imaging.getPixels` (`componentSize` Number 8/16/32) y `getData({chunky})` (Boolean; devuelve typed array) — misma fuente.
- `Document.createPixelLayer(options)` existe y permite `name`/`fillNeutral` — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document
- `executeAsModal` → `hostControl.suspendHistory({documentID,name})` y `resumeHistory(suspensionID, commit)` agrupan cambios en un estado — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/executeasmodal
- `os.freemem()` y `os.totalmem()` devuelven bytes — https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/os/OS.md
- `Document.mode` y `DocumentMode` (BITMAP/CMYK/GRAYSCALE/etc.) — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document y módulo constants.
- Conteos 19×24=456, 10×12=120 y 5×6=30 sobre 4725×5906 px: aritmética verificada.

### SUPUESTO

- Que los `sourceBounds` no se recortan y que `components` sea 3/4 según el modo.
- Que los typed array de `getData` siguen siendo válidos tras `dispose()`.
- Rutas de menú «Imagen > Modo» y «Profundidad de bits»: no verificadas en la documentación consultada; se entregan como SUPUESTO en `docs/spikes/MODOS.md`.
- 512 px como tesela por defecto, pendiente de escritura y CMYK.

## Pruebas con salida completa

- Evidencia del usuario guardada íntegra en el ticket 02; incluye 456/120/30 lecturas, 1226/173/86 ms de lectura, `desajustes de costura=0`, memoria no disponible.
- `node --check spikes/b-teselas/index.js` → `syntax OK`.
- `gga run --no-cache` → `STATUS: PASSED`.
- Primer `git commit` → hook `STATUS: FAILED`: `putPixels` con `commandName` por tesela creaba un estado de historial por tesela. Se corrigió con `suspendHistory`/`resumeHistory` y sin `commandName` en `putPixels`.
- Segundo `gga run --no-cache` → `STATUS: PASSED`, confirmó un solo historial, lotes `imaging`, capa nueva y unidades explícitas.
- `git commit -m "fix(spike-b): suspend history and measure tiled writes"` → hook `STATUS: PASSED`, `4 files changed, 184 insertions(+), 67 deletions(-)`.
- `git push origin main` → `c5fa432..8fb4a93 main -> main`.
- `git ls-remote origin` → `8fb4a93e9923e5a4ea02550ad5eaac8558000eb9`.
- No se ejecutó el plugin ampliado: requiere el usuario en Photoshop 2025.

## GGA real

El hook GGA real bloqueó el primer commit del Spike B por un defecto verificable: un historial por tesela. Tras agrupar con `suspendHistory`/`resumeHistory` y eliminar `commandName` de `putPixels`, el hook aprobó. Verificó también que el archivo está en `spikes/`, que la exención de `require()` es acotada y que las operaciones de píxeles siguen siendo por lotes con `imaging`.

## Riesgos y bloqueos

- El spike no está resuelto: faltan tiempos de escritura, CMYK 8 y gris 16 del usuario.
- La prueba de costura sigue siendo débil; la continuidad del semitono depende del ticket 04 con coordenadas absolutas.
- `os.freemem/totalmem` mide memoria del sistema, no del plugin; se reporta explícitamente así.
- Las rutas de menú para cambiar modo son SUPUESTO y pueden diferir según la versión de Photoshop.

## Registro en Engram

Entradas creadas como evidencia:

- `Evidencia del Spike B guardada y analizada`
- `Spike B ampliado con escritura y modos`
- `SuspendHistory en Spike B para un solo estado`
- `Informe 008 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP actualizado desde https://github.com/guigerdts/ScreenPlus (commit `8fb4a93` o posterior).
2. Seguir `docs/spikes/MODOS.md` para medir en RGB 8, CMYK 8 y gris 16; pulsar **Medir** en cada modo.
3. Copiar el resumen acumulado y pegarlo en el ticket 02.
4. Con esa evidencia se decide la tesela por defecto y se cierra o no el spike.
