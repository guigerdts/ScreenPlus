# Informe 012 — Fallo en 16 bits y cierre de Photoshop en CMYK

## Resumen

Se guardó íntegra la evidencia del usuario en el ticket 02: RGB 16 bits falló con `Photoshop Error. Code: -1`, CMYK cerró Photoshop en 2 de 2 intentos y gris 8 sigue OK. Se verificaron en documentación oficial los tipos y rangos de `imaging`: `componentSize` admite -1/8/16/32, 16 usa `Uint16Array` con rango 0..32768 por defecto (0..65535 con `fullRange`), 32 usa `Float32Array`. Se corrigió el plugin para pedir `componentSize=-1` y mostrar modo, profundidad, `componentSize` real, tipo de array y rango. CMYK quedó bloqueado en el botón normal y aislado en dos botones experimentales con archivo de progreso en `plugin-data:/`. Se documentaron tres vías de diseño sin decidir y sin tocar ADRs.

## Archivos y commits

- `b63f39b37e07c9c16feff6ee0ae8de449d0b5b4e` — `fix(spike-b): real bit depth and guarded CMYK probe`; incluye:
  - `spikes/b-teselas/index.js`, `index.html`,
  - `.scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md`,
  - `docs/spikes/CMYK-DISENO.md`.
- `docs/reports/012-cmyk-y-16-bits.md` — este informe, en commit posterior también subido.

## Decisión y razón

- **16 bits**: el plugin informaba profundidad 16 pero pedía 8. Se usa `componentSize: -1` (profundidad de origen, documentada) y se reporta el `componentSize` real del `PhotoshopImageData` y el `constructor.name` del array. [VERIFICADO: documentación Adobe + código]
- **Rango 16 bits**: se mantiene `fullRange=false` (0..32768) al escribir, coherente con el rango por defecto documentado. [VERIFICADO: Adobe Imaging API]
- **CMYK seguro**: botón normal bloquea CMYK antes de cualquier llamada a `imaging`; existen dos botones experimentales con advertencia visible. [VERIFICADO: evidencia de dos cierres]
- **Progreso**: antes de cada paso del modo experimental se escribe una línea en `plugin-data:/spike-b-cmyk-progreso.txt`; al abrir el panel se muestra su contenido. Así se identifica el último paso tras un cierre. [VERIFICADO: `fs.writeFile` con flag `a` y `readFile` con encoding, documentados en UXP]
- **Dos pasos**: paso 1 solo `getPixels` de 256×256; paso 2 barrido completo con una repetición, habilitado solo si el paso 1 terminó OK en la sesión. [VERIFICADO: implementación; SUPUESTO: reduce riesgo]
- **Diseño CMYK**: `docs/spikes/CMYK-DISENO.md` evalúa (a) canales en gris, (b) CMYK calculado en `core`, (c) otra vía documentada, con tradeoffs. No se decide ni se cambian ADRs. [VERIFICADO: alcance respetado]

## Fuentes

### VERIFICADO

- `getPixels.componentSize` admite `-1` (source depth), 8, 16 y 32 — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `getData` devuelve `Uint8Array` (8), `Uint16Array` (16) o `Float32Array` (32); 16 usa 0..32768 por defecto y 0..65535 con `fullRange` — misma fuente.
- `createImageDataFromBuffer` acepta `Uint8Array`, `Uint16Array` y `Float32Array`; el tipo de array indica `componentSize`; `fullRange` solo afecta a 16 bits — misma fuente.
- `getPixels` tiene opción `colorSpace`, pero la documentación consultada **no enumera** qué modos (RGB/gris/Lab/CMYK) son seguros — misma fuente.
- `fs.writeFile` admite `options.flag` (incluido append) y `fs.readFile` admite encoding — documentación UXP `fs`.
- Evidencia del usuario guardada íntegra en el ticket 02.

### SUPUESTO

- Causa del error de 16 bits: mezcla de buffers de 8 bits con documento de 16; se corrigió pero no hay evidencia de que ya funcione.
- Que CMYK en `getPixels` sea intrínsecamente inseguro o dependa del perfil; solo se sabe que cerró Photoshop dos veces.
- Que la conversión RGB→CMYK en `core` sea computable sin decisiones de perfil/GCR pendientes (ADR 0004 las deja para fase 2).
- Que los dos pasos experimentales reduzcan el riesgo de cierre.

## Pruebas con salida completa

- Evidencia del usuario registrada: RGB 16 → `Photoshop Error. Code: -1. Message: No se ha podido convertir la imagen a 16 bits/canal ^0`; CMYK → cierre en 2/2; gris 8 → OK.
- `node --check spikes/b-teselas/index.js` → `syntax OK`.
- `gga run --no-cache` → `STATUS: PASSED`; verificó exención de `spikes/**`, modal único, lotes `imaging`, capas nuevas y unidades explícitas.
- `git commit -m "fix(spike-b): real bit depth and guarded CMYK probe"` → hook `STATUS: PASSED`, `4 files changed, 303 insertions(+), 142 deletions(-)`.
- `git push origin main` → `cff90ce..b63f39b main -> main`.
- `git ls-remote origin` → `b63f39b37e07c9c16feff6ee0ae8de449d0b5b4e`.
- No se ejecutó el plugin: requiere el usuario en Photoshop 2025.

## GGA real

El hook GGA real aprobó el cambio. Confirmó que la consulta de profundidad no introduce cálculo de dominio en `src/`, que el modo CMYK se bloquea antes de `imaging`, que el modo experimental es una sonda aislada con registro de progreso y que todas las mutaciones siguen en `executeAsModal` con capa nueva borrada. No se usó `--no-verify`, no se reescribió historial y no hubo force-push.

## Riesgos y bloqueos

- El Spike B sigue pendiente: falta evidencia de 16 bits corregido y de CMYK seguro.
- El modo experimental puede cerrar Photoshop otra vez; el archivo de progreso permite identificar el paso, no evita el cierre.
- No se cambiaron ADRs; cualquier decisión de separación CMYK requiere aprobación del usuario.
- El commit histórico `2e8dc40` sigue conteniendo el nombre real; queda a decisión del usuario.

## Registro en Engram

Entradas creadas como evidencia:

- `Fallo 16 bits y cierre CMYK registrados en Spike B`
- `Imaging: profundidades, arrays y rangos verificados`
- `CMYK bloqueado y sonda experimental con progreso`
- `Informe 012 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP actualizado desde https://github.com/guigerdts/ScreenPlus (commit `b63f39b` o posterior).
2. Probar primero el documento RGB 16 bits con el botón normal y pegar el resultado en el ticket 02; debe mostrar `Uint16Array` y `componentSize=16`.
3. Solo si acepta el riesgo, probar los dos botones CMYK experimentales y pegar el archivo de progreso y el resultado.
4. Decidir, con `docs/spikes/CMYK-DISENO.md` a la vista, si se evalúa la vía (a), (b) o (c); no se decidió nada sin su aprobación.
