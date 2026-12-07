# Informe 002 — Línea base, toolchain y ticket 03

## 1. Resumen de lo hecho

Se creó el commit inicial de la documentación pasando por GGA, se montó el toolchain mínimo con Vitest, se indexó el repo con CodeGraph y se completó el ticket 03 con TDD observable (rojo → verde → refactor) para perfiles de malla, tinta y prenda. La conversión de hilos por cm a hilos por pulgada usa 2,54 calculado, nunca una tabla fija, y el LPI por defecto usa `/4.5` marcado como SUPUESTO. Se creó el ticket 16 (codificador PNG 1-bit puro, sin implementar), su ADR 0009 y se ajustaron las dependencias de los tickets 01, 08 y 16. Se ejecutó `impeccable doctor` solo para reportar. No se tocaron los spikes ni se marcaron como resueltos.

## 2. Archivos creados o modificados (rutas) y commits

Commits (convencionales, cada uno con gate GGA ejecutado antes):

- `bba1a12` `docs: establish baseline spec, ADRs and tickets` — 29 archivos, 837 inserciones.
- `3f5742e` `chore: add Vitest toolchain and ignore rules` — `.gitignore`, `package.json`, `package-lock.json` (1.203 inserciones).
- `bc873f8` `feat(core): add mesh, ink and garment profiles with TDD` — `src/core/profiles.js`, `src/core/profiles.test.js`, ticket 03 actualizado (121 inserciones).

Archivos del toolchain y ticket 03:

- `package.json` — script `test: vitest run`, `devDependencies.vitest: ^5.1.2`.
- `package-lock.json`, `.gitignore` (`node_modules/`, `.codegraph/`).
- `src/core/profiles.js` — constantes `CENTIMETERS_PER_INCH = 2,54`, `LPI_DIVISOR = 4,5` (SUPUESTO) y funciones `threadsPerInch`, `defaultLpi`, `makeMeshProfile`, `makeInkProfile`, `makeGarmentProfile`, `inkAllowsGarment`, `checkMinDot`.
- `src/core/profiles.test.js` — 6 pruebas, 2 ciclos TDD.
- `.scratch/screenplus-mvp/issues/03-core-perfiles-y-vitest.md` — criterio `/4.5` como SUPUESTO.
- `.scratch/screenplus-mvp/issues/16-png-1bit-core-encoder.md` — ticket nuevo, no implementado.
- `.scratch/screenplus-mvp/issues/08-t1-monotono-completo.md` — dependencia ajustada a `04, 07 y (01 o 16)`.
- `docs/adr/0009-codificador-png-1bit-puro-como-respaldo.md` — nuevo ADR.
- `docs/reports/002-linea-base-y-ticket-03.md` — este informe.

No se crearon `src/ps/` ni `src/ui/`: el ticket 03 no las necesita. No se tocó `AGENTS.md`.

## 3. Decisiones tomadas y su razón

- **Línea base en un solo commit de documentación**. Razón: todo el repo era un árbol sin commits; agrupar la base existente dio un punto de partida limpio.
- **`test: vitest run` en lugar de `vitest`**. Razón: el modo watch no aplica a ejecución no interactiva; la API de `vitest run` está documentada.
- **Solo `src/core/`**. Razón: el ticket 03 es lógica pura; crear adaptadores sería inventar trabajo fuera de alcance.
- **Conversión `T × 2,54` calculada**. Razón: el usuario la exigió explícitamente, sin valores fijos manuales; 2,54 es la definición internacional de la pulgada.
- **`/4.5` como SUPUESTO en código, test y ticket**. Razón: es una regla empírica acordada en el grill, no un dato verificado con mallas reales.
- **Dos ciclos TDD**. Razón: el skill `/tdd` exige rojo antes de verde y una prueba por rodaja; el seam acordado fue la interfaz pública de `core` (registrado como SUPUESTO por la instrucción de no preguntar).
- **Ticket 16 como respaldo condicionado al Spike A**. Razón: si UXP no conserva 1-bit/300 dpi, el núcleo necesita una ruta determinista; si Spike A pasa, el ticket se cierra sin implementar.
- **ADR 0009 creado**. Pasa el filtro: reversible con costo (contrato de exportación), sorprendente (codificar PNG a mano cuando existe `saveAs`), y alternativa real (depender de UXP o de una librería de producción).
- **`impeccable doctor` solo reportado**. Razón: instrucción explícita de no actualizar ni crear `PRODUCT.md`/`DESIGN.md`.
- **Sin partición ejecutada del ticket 08**. Razón: el usuario pidió solo proponerla.

## 4. Fuentes: VERIFICADO y SUPUESTO

### VERIFICADO

- Vitest se instala como dependencia de desarrollo (`npm install -D vitest`), requiere Node ≥ 22.12 y Vite ≥ 6.4; script `test: vitest run`: https://github.com/vitest-dev/vitest/blob/main/docs/guide/index.md
- API de aserciones `expect(...).toBe`, `.toBeCloseTo`, `.toThrow`: https://github.com/vitest-dev/vitest/blob/main/docs/api/expect.md
- PNG: firma, IHDR/IDAT/IEND, chunk pHYs y CRC por chunk: https://www.w3.org/TR/PNG/
- Deflate: bloques sin compresión BTYPE=00, LEN/NLEN y límite de 65.535 bytes: https://www.rfc-editor.org/rfc/rfc1951.txt
- zlib: CMF/FLG, CM=8 y Adler32 almacenado en orden de bytes de red: https://www.rfc-editor.org/rfc/rfc1950.txt
- `pngjs3`: `sync.read(buffer)` decodifica PNG y expone `depth`, `width`, `height`: https://github.com/jimp-dev/pngjs3/blob/master/_autodocs/api-reference/sync.md
- Conversión de unidades: NIST recomienda factores exactos: https://www.nist.gov/pml/owm/metric-si/unit-conversion
- Adobe UXP/Photoshop (manifest v5 = PS 23.3.0+, `batchPlay`, `imaging`, `executeAsModal`, `fs.writeFile`, `saveAs`): documentación verificada en el informe 001.
- Convenciones y decisiones del proyecto: `AGENTS.md`, `GLOSSARY.md`, `docs/adr/0001`–`0009`, `docs/specs/001-mvp.md`, tickets `.scratch/screenplus-mvp/issues/`.
- TDD: rojo antes de verde, una prueba por rodaja, seams acordados: `/root/.agents/skills/tdd/SKILL.md`.

### SUPUESTO

- Regla `LPI = floor(T × 2,54 / 4,5)`: el divisor 4,5 es empírico del grill; sin validar con mallas reales.
- Umbrales y valores de los fixtures de test (opacidad 0,8/1, `minDot` 0,15, LPI máximos): datos de prueba, no defaults de producto.
- Peso del PNG: 3.496.710 bytes (~3,335 MiB) supone redondear 4724,41 × 5905,51 px a 4725 × 5906, un byte de filtro por fila, 54 bloques deflate y chunks pHYs/IDAT/IEND.
- `pngjs3` es la librería de desarrollo elegida para decodificar en el ticket 16; aún no instalada.
- El seam de prueba único en `core` quedó sin confirmación explícita del usuario por la instrucción de no preguntar salvo bloqueo.

## 5. Pruebas ejecutadas: comandos y resultado completo

- `gentle-ai review validate --gate pre-commit --cwd /root/ScreenPlus` → `{"result":"invalidated","allowed":false,"action":"repository-policy","delivery":"unmanaged", reason:"review enforcement is enabled but no review authority governs this candidate..."}`. Ejecutado antes de cada uno de los tres commits.
- `git config --get core.hooksPath` → `(none)`; `.git/hooks/pre-commit` → no existe. El gate se ejecutó manualmente, no por hook.
- `npm test` antes del código (toolchain sin tests) → `No test files found, exiting with code 1`.
- `npm test` RED (test importa módulo inexistente) → `FAIL src/core/profiles.test.js`, `Error: Cannot find module './profiles.js'`, `Test Files 1 failed`, exit 1.
- `npm test` GREEN ciclo 1 → `Test Files 1 passed (1)`, `Tests 2 passed (2)`, exit 0.
- `npm test` RED ciclo 2 → `makeInkProfile is not a function` ×4, `Tests 4 failed | 2 passed (6)`, exit 1.
- `npm test` GREEN ciclo 2 y tras refactor → `Test Files 1 passed (1)`, `Tests 6 passed (6)`, exit 0.
- `grep -rn "from 'photoshop'\|require('photoshop')\|from '../ps\|from '../ui" src/core` → `core sin dependencias de ps/ui/photoshop`.
- `node -e` cálculo del peso → `{"wPx":4725,"hPx":5906,"bytesPerRow":591,"raw":3490446,"filtered":3496352,"blocks":54,"deflate":276,"total":3496710,"totalMiB":"3.335"}`.
- `gentle-ai codegraph init --cwd /root/ScreenPlus` → `CodeGraph initialized: /root/ScreenPlus`.
- `codegraph sync -q /root/ScreenPlus` → sin salida (correcto).
- `codegraph_codegraph_explore(...)` → localizó 8 símbolos en `src/core/profiles.js`, con call path `makeMeshProfile → defaultLpi → threadsPerInch` y blast radius; advirtió que el índice fue construido con un motor anterior (extraction unknown) frente a CodeGraph v1.6.7 (extraction 30).
- `/root/.agents/skills/impeccable/scripts/impeccable doctor` → `needs a command (1): hook-not-installed [.codex/hooks.json] — No Impeccable design hook is installed... → Run 'impeccable update'...`. No se ejecutó la reparación.

## 6. Resultado de GGA (pre-commit real)

GGA pre-commit es `gentle-ai review validate --gate pre-commit`: devolvió `invalidated`, `allowed: false`, `delivery: unmanaged`, `action: repository-policy`, con la razón "review enforcement is enabled but no review authority governs this candidate, so delivery follows ordinary repository policy". **No** creó lineage, no congeló candidato, no ejecutó reviewers, no emitió aprobación y no bloqueó el commit: la decisión quedó bajo la política ordinaria del repo. No hay hook de git instalado; el gate se invocó a mano antes de cada commit.

El cuarto commit (`341c6ba`, ticket 16, ADR 0009 y este informe) se evaluó con `risk: passive`, `review_due: false` y `changed_lines: 133`; el gate volvió a devolver `invalidated / unmanaged`.

Esto es distinto de `gentle-ai review`: `review assess` es un preflight de riesgo de solo lectura (dio `medium`, `review_due_reason: under_budget` en los tres commits, tras declarar `.atl/` como untracked excluido con `--untracked-scope=exclude --expected-untracked-inventory=sha256:4425...`), y `review status`/`review start` son el ciclo nativo de autoridad. Como `review_due` fue `false`, no se inició ninguna revisión nativa ni hubo consentimiento que relayar.

## 7. Riesgos, bloqueos y contradicciones con ADRs

- **Contradicciones con ADRs:** ninguna. El ticket 16 y el ADR 0009 amplían la decisión de exportación sin contradecir 0003 (core puro) ni 0005 (estrategias intercambiables).
- **Bloqueos:** Spike A y B siguen pendientes de ejecución manual; el ticket 16 depende del resultado de 01; el ticket 08 depende de 01 o 16.
- **Riesgo técnico:** `/4.5` y el peso estimado del PNG no están validados con impresión real; el índice de CodeGraph fue generado con un motor anterior y puede omitir relaciones nuevas.
- **Herramientas:** no hay hook de pre-commit instalado, por lo que el gate GGA depende de ejecución manual; Impeccable reportó un problema de hook (solo reportado).
- **Pendiente:** no se crearon `src/ps`/`src/ui`; no se instaló `pngjs3`; no se implementó el codificador.

## 8. Qué necesita hacer el usuario a continuación

1. Ejecutar los Spikes A y B y pegar la evidencia en los tickets 01 y 02; con eso se decide si el ticket 16 se cierra o se implementa.
2. Validar con mallas reales la regla `/4.5` y los valores de los fixtures antes de convertirlos en defaults.
3. Revisar la propuesta de partición del ticket 08 (sección adicional abajo) y decidir si se ejecuta.
4. Si quiere que el gate GGA corra automáticamente, instalar un hook de pre-commit; no se hizo porque no estaba en el alcance.
5. Opcionalmente reconstruir el índice de CodeGraph con el motor actual si se necesita precisión total de símbolos.

## 9. Propuesta de partición del ticket 08 (no ejecutada)

El ticket 08 hoy mezcla exportación, previsualización, tinta variable, avisos y diseño de panel en una sola rodaja. Propongo, **sin ejecutarlo**, dividirlo en:

- **08a — Monotono mínimo**: panel → PNG 1-bit con tinta fija; bloqueado por 04, 07 y (01 o 16).
- **08b — Monotono con vista previa sustractiva y tinta variable**: bloqueado por 08a, 05 y 14; podría fusionarse con el ticket 14 para evitar dos rodajas sobre la misma capacidad.
- **08c — Avisos y calibración integrados en Monotono**: bloqueado por 08a, 06 y 15.

Tradeoff: gana granularidad y revisiones más pequeñas, pero rompe la regla de "corte vertical completo" si alguna rodaja queda solo de UI o solo de diagnóstico. Por eso la opción preferida sería mantener 08a como único corte nuevo y absorber 08b/08c en los tickets 14, 06 y 15 ya existentes.
