# Informe 003 — GGA real, Spike A mejorado y ticket 04

## Resumen

Se instaló y demostró el hook real de **GGA** (`gga`, distinto de `gentle-ai review`), se consiguió el primer commit pasando por ese hook con los 8 archivos pendientes, se reconstruyó el índice de CodeGraph con el motor actual, se mejoró el Spike A con documento propio en escala de grises a 300 dpi, patrón conocido vía `putPixels`, conversión Bitmap por umbral y relectura del PNG, se completó el ticket 04 con TDD para semitono AM puro y se aplicó la partición del ticket 08. Los spikes siguen sin marcarse resueltos.

## Archivos y commits

Commits nuevos, todos con el hook GGA real ejecutado:

- `043ef2d` `feat(spikes): add UXP panels for PNG and tile probes` — 8 archivos: `spikes/a-png-1bit/*`, `spikes/b-teselas/*`, `docs/spikes/GUIA-CARGA.md`, `docs/reports/002b-plugins-de-spike.md`.
- `9dc28b0` `feat(spike-a): generate patterned 1-bit PNG from scratch` — `spikes/a-png-1bit/index.js`, `docs/spikes/A-export-1bit-png.md`.
- `5917706` `feat(core): add deterministic AM halftone dot with TDD` — `src/core/halftone.js`, `src/core/halftone.test.js`, `docs/adr/0010-punto-redondo-am-por-coordenadas-absolutas.md`.
- `3a591df` `refactor(tickets): split T1 slice and update dependencies` — `08` → `08a`, ajustes en 06, 09–16 y evaluación `pngjs`.
- `docs/reports/003-gga-spike-a-ticket-04.md` — este informe.

Sin commit: la configuración global de GGA y la instalación del hook (no generan archivos versionados); la reconstrucción del índice de CodeGraph (`.codegraph/` está en `.gitignore`).

**Historial anterior:** `bba1a12`, `3f5742e`, `bc873f8`, `341c6ba` y `211d242` **no pasaron por GGA**: usaron `gentle-ai review validate/assess`. No se reescribió ese historial; se documenta aquí.

## Decisiones y razón

- **GGA real = `gga`, no `gentle-ai review`.** El README oficial describe `gga install`, `.gga` y `RULES_FILE=AGENTS.md`; se verificó con el CLI instalado v2.10.1.
- **Proveedor `opencode`, reglas `AGENTS.md`.** Ya estaban en la configuración global `/root/.config/gga/config`; no faltó proveedor ni API key. `gga run` lo demostró.
- **Sin `.gga` de proyecto.** La configuración global ya era válida y un archivo proyecto no cambiaría el resultado; además, meterlo en el primer commit habría cambiado la lista de 8 archivos pedida.
- **Correcciones exigidas por GGA**: nombres con unidades (`TARGET_DPI`, `TILE_SIZES_PX`, `*Px`, `xPxPerM`), `executeAsModal` también para lecturas, y exención documentada de `require()` en entrypoints UXP. Razón: son reglas de `AGENTS.md` o errores verificables, no gustos del revisor.
- **Spike A sobre documento propio.** `documents.add` con `resolution`, `mode` y `fill` evita tocar documentos del usuario.
- **Umbral 50 % con `HALFTHRESHOLD`.** Es el método Bitmap que no trama; se dejó de pasar `resolution` en `BitmapConversionOptions` porque ese campo es de frecuencia de trama, no dpi.
- **Fallback `imageSize` por `batchPlay` solo si `documents.add` no respeta 300 dpi.** Su descriptor quedó marcado como SUPUESTO porque Context7 no devolvió el esquema.
- **Semitono AM con coordenadas absolutas y punto redondo.** Garantiza teselado idéntico; el radio `sqrt(tono/π)` da área lineal en el tono. ADR 0010 creado: pasa el filtro por irreversible, sorprendente y con alternativas reales.
- **Tolerancia de cobertura 0,03 como SUPUESTO.** Pendiente de validar con mallas reales; la compensación de ganancia queda en el ticket 15.
- **Ticket 08 partido sin cambios de producto**: queda 08a mínimo; 08b absorbido por 14; 08c repartido entre 06 y 15. Razón: quitar mezcla de responsabilidades sin crear rodajas horizontales.
- **Se mantiene `pngjs3` en el ticket 16.** `pngjs@7.0.0` existe en npm, pero Context7 solo verificó la API de `pngjs3@6.1.1`; no se instala nada hasta evidencia del Spike A.

## Fuentes

### VERIFICADO

- GGA: README oficial https://github.com/Gentleman-Programming/gentleman-guardian-angel/blob/main/README.md y `docs/configuration.md` / `docs/providers.md` del mismo repo. CLI local `gga v2.10.1`.
- `app.documents.add({width,height,resolution,mode,fill})`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/documents
- `imaging.createImageDataFromBuffer` con `components:1`, `colorSpace:"Grayscale"`, `colorProfile:"Gray Gamma 2.2"` y `imaging.putPixels`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `BitmapConversionType.HALFTHRESHOLD` y `BitmapConversionOptions.method`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/modules/constants y https://raw.githubusercontent.com/adobedocs/uxp-photoshop/main/src/pages/ps-reference/objects/conversionoptions/bitmapconversionoptions.md
- `app.open(entry)`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/photoshop
- Estructura PNG y pHYs: https://www.w3.org/TR/PNG/
- Context7: `/jimp-dev/pngjs3` (`sync.read`) y ausencia de documentación para `pngjs`.
- `npm view pngjs version` → 7.0.0; `npm view pngjs3 version` → 6.1.1.
- Reglas del proyecto: `AGENTS.md`, `GLOSSARY.md`, `docs/adr/0001`–`0010`, tickets y reports anteriores.

### SUPUESTO

- `HALFTHRESHOLD` = umbral 50 % sin trama.
- `getData({chunky:true})` sobre Bitmap devuelve bytes 0/255 de un componente.
- pHYs ≈ 11811 px/m para 300 dpi; el panel reporta el valor crudo, no lo calcula.
- Descriptor `imageSize` por `batchPlay` sin remuestreo.
- Patrón de prueba (borde 2 px, líneas 1 px cada 16/12 px, bloque 20 × 20) y tolerancia de cobertura 0,03.
- `pngjs` como alternativa: existe en npm pero no verificada en Context7; por eso no se adoptó.

## Pruebas con salida

- `gga install` → `✅ Installed pre-commit hook: .git/hooks/pre-commit`.
- `gga config` → `PROVIDER: opencode`, `RULES_FILE: AGENTS.md`, `Rules File: Found`.
- `gga run --no-cache` (8 archivos) → primero `STATUS: FAILED` (literales `300` sin `DPI` y `SIZES` sin `PX`); luego `STATUS: FAILED` (`getPixels` fuera de modal y conversión dpi fuera de `core`); luego `STATUS: FAILED` (nombres `ihdr.width`/`phys.x` sin unidad); luego `STATUS: FAILED` (`require` vs ES modules y lógica pura fuera de `core`); tras documentar la exención de spike → `STATUS: PASSED`, `✅ CODE REVIEW PASSED`.
- `git commit` de los 8 archivos → el hook volvió a fallar con nombres de unidad en IHDR/pHYs; tras corregir → `STATUS: PASSED`, commit `043ef2d`, `8 files changed, 509 insertions(+)`.
- `node --check` sobre ambos `index.js` → `syntax OK`.
- `codegraph index /root/ScreenPlus` → `Indexed 4 files`, `35 nodes, 102 edges in 1.4s`; `codegraph sync -q` sin salida; `codegraph explore "..."` → 7 símbolos en 2 archivos.
- `npm test` (ticket 04, RED) → `FAIL src/core/halftone.test.js`, `Cannot find module './halftone.js'`, `Test Files 1 failed | 1 passed`.
- `npm test` (GREEN y tras refactor) → `Test Files 2 passed (2)`, `Tests 10 passed (10)`, exit 0.
- `grep -rn` de imports en `src/core` → `core sin dependencias de ps/ui/photoshop`.
- `git commit` del ticket 04 → hook `STATUS: PASSED`, `3 files changed, 95 insertions(+)`.
- `git commit` de tickets → `⚠️ No matching files staged for commit` (solo Markdown), commit `3a591df`, `11 files changed, 26 insertions(+), 25 deletions(-)`.

## GGA real

GGA es **`gga`**, el hook de pre-commit del repositorio Gentleman Guardian Angel. Lee `AGENTS.md`, envía los archivos stageados al proveedor configurado (`opencode`) y puede bloquear el commit. En esta sesión bloqueó cuatro veces y aprobó después de corregir nombres de unidades, envolver lecturas en `executeAsModal` y documentar la exención de `require()` para entrypoints UXP.

`gentle-ai review` es otro sistema: `review assess` es un preflight de riesgo y `review validate --gate pre-commit` devuelve `invalidated/unmanaged`; no crea autoría de revisión ni bloquea commits. Los commits anteriores a `043ef2d` pasaron por ese sistema, **no por GGA**. A partir de `043ef2d`, cada commit fue revisado por el hook real.

## Riesgos y bloqueos

- Los spikes siguen pendientes: sin ejecución en Photoshop 2025 no hay evidencia para cerrarlos.
- El fallback `imageSize` y la equivalencia `HALFTHRESHOLD` = 50 % no están verificados; si fallan, el panel lo registrará como error/aviso.
- La tolerancia 0,03 del semitono y el patrón de prueba son SUPUESTO; requieren validación con mallas reales.
- CodeGraph MCP quedó sin servicio al liberar el lock para reconstruir; la verificación se hizo con CLI (`codegraph explore`), que responde correctamente.
- No se instaló `pngjs3` ni `pngjs`; el ticket 16 sigue sin implementar.

## Registro en Engram

Entradas creadas como evidencia:

- `GGA real instalado y demostrado (hook pre-commit)`
- `Spike A mejorado con patrón, umbral 50% y relectura`
- `Ticket 04: semitono AM puro con TDD`
- `Partición del ticket 08 y evaluación pngjs`
- `Informe 003 registrado`

## Qué debe hacer el usuario

1. Cargar el Spike A mejorado con `docs/spikes/GUIA-CARGA.md`, ejecutarlo y pegar el texto en el ticket 01; solo con evidencia se cierra.
2. Validar con mallas reales la regla `/4.5`, la tolerancia 0,03 y el umbral 50 %.
3. Decidir si el fallback `imageSize` debe promoverse a `src/core` o descartarse.
4. Mantener el hook GGA instalado; no hay API key pendiente reportada.
