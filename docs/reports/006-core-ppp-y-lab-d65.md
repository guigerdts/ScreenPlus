# Informe 006 — Siguiente corte de core sin Photoshop

## Resumen

Se calculó la frontera real de tickets, se eligió el núcleo de diagnóstico del ticket 06 como único corte desbloqueado de `core` puro, se implementó con TDD y se subió con GGA real. Se verificó en documentación oficial que Lab de Photoshop usa D50, se anotó en ADR 0011 y en el glosario que la interfaz debe leer sRGB y etiquetar su resultado como Lab D65, sin cambiar la decisión del ADR. Se confirmó ADR 0010 y se listaron los 11 ADRs activos. No se tocaron los tickets 01, 02 ni 16.

## Archivos y commits

- `4d924d2` `feat(core): add PPP diagnostics and film totals with TDD` — `src/core/diagnostico.js`, `src/core/diagnostico.test.js`; push a `origin/main`.
- `docs/adr/0011-lab-d65-directo-sin-adaptacion.md`, `GLOSSARY.md` y `docs/reports/006-core-ppp-y-lab-d65.md` — anotaciones e informe, en un commit posterior con su push.

## Frontera real de tickets

- Implementados por evidencia en git: 03 (`bc873f8`), 04 (`5917706`) y 05 (`3db8b2b`). Sus estados en el ticket pueden estar desactualizados, pero el código y los tests existen.
- Desbloqueados (bloqueos satisfacidos): 06 (bloqueado por 03, ya implementado) y los spikes 01/02, excluidos por instrucción.
- Bloqueados: 07 (por 06), 08a (por 07 y por la ruta PNG 01/16), 09–15 (por 08a, directa o indirectamente) y 16 (por 01, excluido).

## Decisión y justificación

Se eligió **el núcleo del ticket 06**: es el único trabajo desbloqueado que no depende de los spikes y cuya lógica —PPP de origen, PPP efectivo y total de películas— es matemática pura. La copia del documento y la lectura de resolución siguen en el adaptador `ps`, conforme a ADR 0003. Este corte desbloquea el diagnóstico que necesita el panel (07) y, por esa vía, la cadena hacia 08a.

## Decisiones y razón

- **Tres funciones puras**: `pppOrigenRequerido`, `diagnosticarPpp` y `totalPeliculas`, sin imports.
- **PPP efectivo = peor eje** entre ancho y alto; aviso cuando queda bajo el objetivo y marca adicional cuando queda bajo el mínimo absoluto (ADR 0006).
- **Totales por técnica**: CMYK 4 + base blanca + blanco de luces; Spot planas + base blanca; DTF color + capa blanca; Monotono como fallback.
- **Lab D65 etiquetado**: la UI lee sRGB y usa `srgbToLabD65`; no mezclar con Lab de Photoshop.
- **ADR sin cambio de decisión**: solo se añadió una nota de consecuencia a 0011.

## Fuentes

### VERIFICADO

- ADR 0006 y ticket 06 para PPP y desglose; GLOSSARY.md para términos.
- W3C CSS Color 4 para Lab y croma: https://www.w3.org/TR/css-color-4 (verificado en entregas anteriores).
- Documentación oficial de Adobe: «Lab data uses the "Lab D50" color profile» — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `docs/adr/0010-punto-redondo-am-por-coordenadas-absolutas.md` existe; 11 ADRs listados, ninguno marcado como reemplazado.
- Salidas de git y GGA reproducidas abajo.

### SUPUESTO

- Redondeo a dos decimales en el informe del PPP efectivo.
- Los estados de los tickets 03 y 04 no fueron actualizados a `done` en sus archivos; se infiere por commit.
- Cualquier valor de PPP o umbral sigue pendiente de validación con impresión real.

## Pruebas con salida completa

- `npm test` RED → `Error: Cannot find module './diagnostico.js'`, `Test Files 1 failed | 3 passed`, exit 1.
- `npm test` GREEN → `Test Files 4 passed (4)`, `Tests 20 passed (20)`, exit 0.
- `npm test` tras refactor (helper `pppDesdePxMm`) → `Tests 20 passed (20)`, exit 0.
- `grep` de imports en `src/core` → `core sin dependencias de ps/ui/photoshop`.
- GGA en el commit → `STATUS: PASSED`, `✅ CODE REVIEW PASSED`, `2 files changed, 97 insertions(+)`.
- `git push origin main` → `5a7a1eb..4d924d2 main -> main`.
- Verificación Lab: Context7 devolvió el texto «Lab data uses the "Lab D50" color profile» con fuente Adobe oficial.

## GGA real

El hook GGA revisó `src/core/diagnostico.js` con proveedor `opencode` y reglas `AGENTS.md` y aprobó el commit. Verificó pureza del núcleo, unidades explícitas (`anchoMm`, `altoMm`, `anchoPx`, `altoPx`, `lpi`, `ppp*`) y cobertura Vitest del cálculo. No se usó `--no-verify`; no se reescribió historial.

## ADRs

| ADR | Estado |
| --- | --- |
| 0001 Perfil de tinta separado del perfil de malla | activo |
| 0002 Modelo sustractivo de descarga | activo |
| 0003 Núcleo puro con adaptadores de salida | activo |
| 0004 Semitono gobernado por calibración | activo |
| 0005 Separación como estrategias intercambiables | activo |
| 0006 PPP de película separado del PPP de origen | activo |
| 0007 Límite de nueve colores planos | activo |
| 0008 Semitono variable por color de prenda | activo |
| 0009 Codificador PNG 1-bit puro como respaldo | activo |
| 0010 Punto redondo AM por coordenadas absolutas | activo — archivo confirmado |
| 0011 Lab D65 directo sin adaptación | activo — nota de consecuencia añadida, decisión intacta |

## Riesgos y bloqueos

- Los spikes siguen pendientes; no se tocaron 01, 02 ni 16.
- El adaptador `ps` del ticket 06 sigue sin ejecutar en Photoshop; el núcleo ya está listo para consumirlo.
- Lab D50 de Photoshop frente a Lab D65 del plugin: los valores no son intercambiables; la interfaz debe etiquetarlos.
- Los estados de los tickets 03/04 están desactualizados en sus archivos; se registra aquí para no perder la evidencia.

## Registro en Engram

Entradas creadas como evidencia:

- `Frontera de tickets tras prompt 6`
- `Ticket 06: núcleo de PPP y total de películas`
- `Lab D65: interfaz sRGB y consecuencia Lab D50 de Photoshop`
- `Informe 006 registrado`

## Qué debe hacer el usuario

1. Seguir con el adaptador `ps` del ticket 06 (copia de documento y lectura de resolución desde Photoshop) y luego habilitar 07.
2. Ejecutar los Spikes A y B para desbloquear 08a y la cadena de técnicas.
3. Confirmar en la UI que todo valor Lab obtenido de sRGB se muestra como «Lab D65» y nunca se mezcla con Lab de Photoshop.
