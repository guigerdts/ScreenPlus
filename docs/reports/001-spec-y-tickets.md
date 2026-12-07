# Informe 001 — Especificación y tickets del MVP de ScreenPlus

## 1. Resumen de lo hecho

Se escribió la especificación del MVP sin código de producto: técnicas T1–T4, módulos M1–M4, semitono AM y extracción de paleta en Lab. Se verificó la API de Photoshop/UXP contra la documentación oficial, se propuso el `manifest.json` inicial con `minVersion` derivado de las APIs usadas, se dejaron preparados dos protocolos manuales de spike y se generaron 15 tickets verticales con dependencias explícitas, ordenados con `core` primero y TDD. Todo usa los términos canónicos de `GLOSSARY.md` y respeta los ADRs.

## 2. Archivos creados o modificados (rutas)

- `docs/specs/001-mvp.md` — especificación del MVP y propuesta de manifiesto.
- `docs/spikes/A-export-1bit-png.md` — protocolo manual del Spike A.
- `docs/spikes/B-imaging-tiles.md` — protocolo manual del Spike B.
- `.scratch/screenplus-mvp/issues/01-spike-a-export-1bit-png.md`
- `.scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md`
- `.scratch/screenplus-mvp/issues/03-core-perfiles-y-vitest.md`
- `.scratch/screenplus-mvp/issues/04-core-semitono-am.md`
- `.scratch/screenplus-mvp/issues/05-core-modo-camisa-y-tinta-sugerida.md`
- `.scratch/screenplus-mvp/issues/06-ps-copia-y-diagnostico-ppp.md`
- `.scratch/screenplus-mvp/issues/07-panel-perfiles-y-diagnostico.md`
- `.scratch/screenplus-mvp/issues/08-t1-monotono-completo.md`
- `.scratch/screenplus-mvp/issues/09-t2-cmyk-completo.md`
- `.scratch/screenplus-mvp/issues/10-t3-spot-completo.md`
- `.scratch/screenplus-mvp/issues/11-t4-dtf-completo.md`
- `.scratch/screenplus-mvp/issues/12-m1-base-blanca-y-m2-blanco-de-luces.md`
- `.scratch/screenplus-mvp/issues/13-m4-descarga.md`
- `.scratch/screenplus-mvp/issues/14-m3-semitono-variable.md`
- `.scratch/screenplus-mvp/issues/15-carta-de-calibracion.md`
- `docs/reports/001-spec-y-tickets.md` — este informe.

No se creó ni modificó código de producto, `manifest.json` real, `package.json` ni tests ejecutables.

## 3. Decisiones tomadas y su razón

- **Se usó la plantilla de `/to-spec` y `/to-tickets` en español**, con historias exhaustivas y tickets de un archivo por corte. Razón: el usuario pidió esas skills y que los documentos usen los términos del glosario.
- **Se omitieron los pasos de entrevista de ambas skills** (consulta de seams y quiz de granularidad). Razón: instrucción explícita de preguntar solo si hay bloqueo; la elección de un único seam en `core` quedó registrada como SUPUESTO.
- **`host.minVersion: 23.3.0`**. Razón: la guía de manifest v5 exige PS 23.3.0+/UXP 6.0+; `executeAsModal` (22.5) y `batchPlay` (23.0) no elevan ese mínimo.
- **`localFileSystem: "request"` y sin permiso de red**. Razón: `request` habilita pickers de apertura y guardado; `AGENTS.md` prohíbe red y binarios nativos.
- **Dos spikes independientes y sin bloqueos**, con protocolo manual y evidencia obligatoria. Razón: requieren Photoshop abierto; no se marcan resueltos sin evidencia.
- **15 tickets con bloqueos reales, no artificiales**: los spikes no bloquean el core; el primer corte vertical (T1) concentra exportación, semitono, panel y PPP; las técnicas y módulos posteriores se apoyan en él.
- **Criterio de diseño del panel con Impeccable en modo Operate**. Razón: es una herramienta de trabajo; se priorizan familiaridad, densidad, estados completos y consistencia sobre expresión visual. Se aplica solo a los tickets con interfaz.
- **Tickets como archivos locales**. Razón: no hay issue tracker configurado en el repo; la variante local de `/to-tickets` aplica.
- **Sin commit**. Razón: el usuario pidió spec y tickets, sin implementación ni publicación.

## 4. Fuentes consultadas: VERIFICADO y SUPUESTO

### VERIFICADO (con fuente)

- Manifest v5 exige PS 23.3.0+/UXP 6.0+; `host.minVersion` de ejemplo `23.3.0`; `localFileSystem` acepta `request`, `plugin` y `fullAccess`: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/guides/uxp-guide/uxp-misc/manifest-v5/index.md
- `batchPlay(descriptors, options)` ejecuta comandos de Photoshop: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/batchplay.md
- `imaging.getPixels` acepta `sourceBounds`, `componentSize` y `targetSize`; `putPixels` usa `layerID`, `imageData`, `targetBounds` y `commandName`: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/imaging.md
- `executeAsModal(fn, {commandName})` y `suspendHistory`/`resumeHistory`: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/media/executeasmodal.md y https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md
- `fs.writeFile` escribe datos en UXP y `storage.localFileSystem` entrega tokens de archivo: https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/fs/fs.md y https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/uxp/Persistent%20File%20Storage/storage.md
- `document.saveAs` admite PNG con token UXP; `BitsPerChannelType.ONE` existe: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md y https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/modules/constants.md
- Convenciones del proyecto, términos y decisiones: `AGENTS.md`, `GLOSSARY.md`, `docs/adr/0001`–`0008`.
- Criterio de interfaz: `/root/.agents/skills/impeccable/reference/operate.md` (modo Operate).
- Formatos de spec y tickets: `/root/.agents/skills/to-spec/SKILL.md` y `/root/.agents/skills/to-tickets/SKILL.md`.

### SUPUESTO (sin verificar)

- `document.saveAs.png(entry, options, true)` existe y conserva 1 bit y 300 dpi; viabilidad de PNG 1-bit desde UXP → Spike A.
- Tamaño de tesela óptimo, memoria y ausencia de costuras con `imaging` → Spike B.
- ΔE00 ≤ 5, umbral de contraste L*, tinta sugerida y defaults sin calibrar → marcados como sin validar en la spec y tickets.
- Equivalencia 33T ≈ 84, 36T ≈ 91, 43T ≈ 109 hilos por pulgada: dato aportado por el usuario en el grill, no verificado con patrón de malla físico.
- Un único seam de prueba en `core`, `id` del manifiesto, iconos del panel y ausencia de `package.json` inicial: decisiones de diseño constatadas en el repo vacío.

## 5. Pruebas ejecutadas: comandos y resultado

- `codegraph_codegraph_explore(projectPath=/root/ScreenPlus)` → sin índice `.codegraph/`; caída a filesystem.
- `find . -maxdepth 4 -type f` → repo sin código: `AGENTS.md`, `.atl/`, `GLOSSARY.md`, `docs/adr/`; sin `package.json`, sin tests, sin tracker configurado.
- `gentle-ai review mode status` → `receipt-driven development: on (decided by global)`.
- `context7 resolve-library-id` + `query-docs` sobre `/adobedocs/uxp-photoshop` y `/adobedocs/uxp` → fuentes listadas en la sección 4.
- `/root/.agents/skills/impeccable/scripts/impeccable context` → sin `PRODUCT.md` ni `DESIGN.md`; `NO_PRODUCT_MD`, `PRODUCT_INIT_REQUIRED`, detector no instalado.
- `grep -rn` sobre los artefactos → sin `modo mixto` como decisión vigente, sin `underbase` como término canónico, sin restos de texto mezclado.
- `find docs/specs docs/spikes .scratch/screenplus-mvp/issues -type f | wc -l` → 18 archivos; tickets: 15.
- No se ejecutó Vitest ni ninguna prueba de producto: no existe runner instalado y la tarea excluía implementación.

## 6. Resultado de GGA

Primer pase:

```
gentle-ai review assess --cwd /root/ScreenPlus --agent opencode --json
schema: gentle-ai.review-assessment/v1
risk: high
reason: unassessable — untracked files require explicit declaration
review_due: true (high_risk)
Error: untracked files require an explicit declaration
```

Se obtuvo el inventario canónico con:

```
gentle-ai review status --cwd /root/ScreenPlus --contract gentle-ai.review-integration/v2 --agent opencode --next-transition
eligible_untracked_inventory: sha256:ba4ab4263f53bf506d2c93868a3d38799ab5d82f9d4eefb4d58429c721e6536e
next_transition: collect intended_untracked_selection
```

Segundo pase con selección explícita de los 27 archivos cambiados:

```
gentle-ai review assess --cwd /root/ScreenPlus --agent opencode --json \
  --untracked-scope=select \
  --expected-untracked-inventory=sha256:ba4ab... \
  --intended-untracked=<cada ruta>
schema: gentle-ai.review-assessment/v1
risk: passive
reasons: [{ "code": "non_executable_only" }]
changed_paths: 27
changed_lines: 680
candidate.consumed: false
review_due: false
review_due_reason: passive
```

No hubo commit, por lo que no se invocó la puerta pre-commit. El resultado es informativo: `passive` → lectura estructural, sin ceremonia de revisión.

## 7. Riesgos, bloqueos y contradicciones con ADRs

- **Bloqueos:** Spike A y Spike B requieren Photoshop 2025 abierto y ejecución manual; sin evidencia no se cierran.
- **Contradicciones con ADRs:** ninguna. La spec refleja ADR 0001–0008: técnicas independientes sin modo mixto, base blanca separada del límite de nueve, descarga sustractiva, calibración sin constantes fijas, PPP separados y M3 por color de prenda.
- **Riesgo técnico:** PNG 1-bit y rendimiento por teselas son supuestos hasta que los spikes entreguen evidencia; si fallan, hay que reabrir las decisiones de exportación y teselado.
- **Herramientas:** Codegraph sin índice; Impeccable sin `PRODUCT.md`, `DESIGN.md` ni detector instalado; no hay issue tracker, por lo que los tickets viven en `.scratch/`.
- **Sin validación:** ΔE00, contraste L*, tinta sugerida y defaults sin calibrar siguen marcados como pendientes de pruebas reales.

## 8. Qué necesita el usuario hacer a continuación

1. Ejecutar los Spikes A y B en Photoshop 2025 siguiendo `docs/spikes/A-export-1bit-png.md` y `docs/spikes/B-imaging-tiles.md`, y pegar la evidencia en los tickets 01 y 02.
2. Validar con imágenes reales el umbral ΔE00 ≤ 5, el contraste L*, la tinta sugerida y los defaults sin calibrar; actualizar los tickets con los resultados.
3. Confirmar o corregir la granularidad y las dependencias de los 15 tickets antes de arrancar el ticket 03.
4. Si se quiere usar un issue tracker real o Codegraph, configurarlos antes de la implementación.
5. Después, arrancar el trabajo en orden de frontier: 01, 02 y 03 pueden comenzar ya; el resto espera sus bloqueos.
