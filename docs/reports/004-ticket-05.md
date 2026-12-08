# Informe 004 — Cierre de GGA y ticket 05

## Resumen

Se auditó la exención de `require()` escrita para pasar GGA y se confirmó que está acotada a `spikes/` y a plugins de prueba, sin debilitar `src/`. Se pasó una revisión GGA dirigida sobre `profiles.js` y su test, se corrigieron los hallazgos del hook y se completó el ticket 05 con TDD: conversión sRGB→Lab D65, modo de camisa por L*, tinta sugerida con mismo tono y menor L* con reducción de croma hasta gamut sRGB, contraste de luminosidad y uso del Color residual en descarga. Se creó el ADR 0011. Los spikes no se tocaron ni se marcaron resueltos.

## Archivos y commits

- Sin commit: auditoría de la exención (no requirió cambios).
- `11aa927` `refactor(core): align profile names with domain glossary` — `src/core/profiles.js`, `src/core/profiles.test.js`.
- `3db8b2b` `feat(core): add Lab D65 shirt mode and ink suggestion with TDD` — `src/core/color.js`, `src/core/color.test.js`, `docs/adr/0011-lab-d65-directo-sin-adaptacion.md`.
- `545072f` `docs(ticket-05): record Lab D65 implementation and evidence` — ticket 05 actualizado.
- `docs/reports/004-ticket-05.md` — este informe.

No cambiaron dependencias: 07, 10, 12, 13 y 14 siguen bloqueados por 05, que ahora está `done`.

## Decisiones y razón

- **La exención de `require()` queda como está.** Dice explícitamente «sonda desechable fuera de `src/`» y «la regla ES modules de AGENTS.md rige `src/`, no estos plugins de prueba»; no es una exención global.
- **GGA se pasó una sola vez de forma dirigida** sobre los archivos de perfiles; el hook del primer commit encontró otras observaciones y se corrigieron antes de commitear.
- **Nombres del dominio en `core`.** `meshTPerCm`, `minPuntoFraccionArea`, `camisasPermitidas`, `modoDeCamisaPorLStar`, `tintaSugerida` y `contrasteLuminosidad` siguen `GLOSSARY.md` y hacen explícitas las unidades.
- **Lab D65 directo.** W3C CSS Color 4 define `lab()` sobre D50, pero el proyecto decide trabajar contra D65 sin adaptación Bradford; ADR 0011 registra el porqué y la consecuencia: los L* no son intercambiables con `lab()` de CSS.
- **Reducción de croma iterativa.** Conserva tono y L*; se apoya en el principio de croma decreciente de CSS Color 4 §14.1.3.
- **Contrato de `labToSrgbD65`:** canales recortados a [0,255]; la función `labEstaEnGamutSrgb` tiene tolerancia numérica para no rechazar primarios por ruido de coma flotante.
- **Umbrales, descenso de L* y tolerancias siguen como SUPUESTO** hasta pruebas reales.

## Fuentes

### VERIFICADO

- W3C CSS Color 4: transferencia sRGB, matrices `lin_sRGB_to_XYZ` y `XYZ_to_lin_sRGB`, D65, epsilon/kappa y croma decreciente: https://www.w3.org/TR/css-color-4
- Valores de referencia calculados con esas fórmulas: blanco `[100,0,0]`, negro `[0,0,0]`, `#7654CD` → `[45.084,42.118,-58.139]`, rojo → `[53.237,80.090,67.203]`.
- README y docs de GGA: https://github.com/Gentleman-Programming/gentleman-guardian-angel/blob/main/README.md
- `GLOSSARY.md`, `AGENTS.md`, `docs/adr/0001`–`0011`, tickets y reports anteriores.

### SUPUESTO

- Umbrales L* 70/30, descenso de L* de 10, umbral de contraste de 3, tolerancia Lab de 0,5 y tolerancia de gamut `1e-6`.
- Que la sección del gamut sRGB a L* fijo sea star-shaped alrededor del eje neutro para la búsqueda binaria de croma.
- Que `lab()` D65 directo sea la referencia correcta para el flujo; ADR 0011 lo registra como decisión, no como dato medido.

## Pruebas con salida completa

- Auditoría: `grep` sobre `spikes/` devolvió las tres líneas de exención en los dos `index.js`, con el alcance «fuera de src/» y «no estos plugins de prueba».
- `gga run --no-cache` sobre `profiles.js` → `STATUS: PASSED`, `✅ CODE REVIEW PASSED`.
- `npm test` tras el cambio de nombres → `Test Files 2 passed (2)`, `Tests 10 passed (10)`, exit 0.
- `npm test` RED del ticket 05 → `FAIL src/core/color.test.js`, `Cannot find module './color.js'`, `Test Files 1 failed | 2 passed`, exit 1.
- `npm test` GREEN → `Test Files 3 passed (3)`, `Tests 15 passed (15)`; tras añadir pruebas de gamut e inversión → `Tests 17 passed (17)`, exit 0.
- `grep` de imports en `src/core` → `core sin dependencias de ps/ui/photoshop`.
- Primer `git commit` del ticket 05 → hook `STATUS: FAILED`: `labEstaEnGamutSrgb` devolvía `false` para primarios por ruido de coma flotante y `labToSrgbD65` no tenía contrato ni test. Se corrigió con tolerancia `1e-6`, recorte a [0,255] y dos pruebas nuevas.
- Segundo `git commit` del ticket 05 → hook `STATUS: PASSED`, `3 files changed, 202 insertions(+)`.
- `git commit` del ticket 05 documental → `⚠️ No matching files staged for commit` (solo Markdown), commit `545072f`.

## GGA real

GGA (`gga`, hook de pre-commit) evaluó los archivos de `core` y bloqueó el commit del ticket 05 por defectos reales que `npm test` no cubría: el predicado de gamut fallaba en el límite y la conversión inversa carecía de contrato. Ambos se corrigieron con evidencia verificable. La exención de los spikes solo aplica a `spikes/` y no se modificó. No se usó `gentle-ai review` para estas decisiones.

## Riesgos y bloqueos

- Los spikes siguen pendientes de ejecución manual; no se tocaron.
- Los umbrales y tolerancias del ticket 05 no están validados con prendas reales.
- La búsqueda de croma asume una forma del gamut no verificada en la práctica; el resultado final se comprueba con `labEstaEnGamutSrgb`.
- No hay cambios de dependencias entre tickets; 05 pasó a `done` y sus dependientes ya pueden arrancar cuando se cumplan sus otros bloqueos.

## Registro en Engram

Entradas creadas como evidencia:

- `Auditoría de exención de spike: alcance correcto`
- `GGA sobre profiles: nombres canónicos aplicados`
- `Ticket 05: Lab D65 y tinta sugerida con TDD`
- `Informe 004 registrado`

## Qué debe hacer el usuario

1. Ejecutar los Spikes A y B con la guía de UDT y pegar la evidencia en los tickets 01 y 02.
2. Validar con prendas y tintas reales los umbrales L*, el descenso de L*, el contraste y la regla `/4.5`.
3. Confirmar que la conversión Lab D65 directa es la deseada frente a Lab D50 antes de usarla en producción.
