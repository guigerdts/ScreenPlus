# Informe 010 — Limpieza del nombre de usuario en el repo público

## Resumen

Se buscó el nombre de usuario de Windows en el árbol actual y en todo el historial, con barras invertidas, barras normales y codificación. Aparecía en `docs/reports/009-evidencia-spikes-y-mejoras.md` y en el commit que lo introdujo. Se sustituyó por `<USUARIO>` en el árbol actual y se corrigió la entrada de Engram que lo contenía. El nombre sigue presente en un commit anterior; no se reescribió historial ni se hizo force-push, y queda a decisión del usuario. Se formalizó la exención de `spikes/**` en `AGENTS.md`, se agregó la variante A3 vía `batchPlay` y se confirmó A4 (ticket 16 y ADR 0009). Los spikes siguen pendientes.

## Archivos y commits

- `4583056b4488bcb74c5fb8bd79381f2f631261c2` — `fix(privacy): sanitize username and formalize spike scope`: corrige el informe 009, agrega A3 vía `batchPlay`, actualiza `docs/spikes/A-export-1bit-png.md` y formaliza la exención en `AGENTS.md`.
- `14868c174d84917f6593c2fb42de6c3a0cda0ae4` — `chore: keep local skill registry untracked`: quita `.atl/` del índice después de que un `git add -A` lo incluyera por accidente; el directorio vuelve a estar sin versionar.
- `docs/reports/010-limpieza-nombre-usuario.md` — este informe, en commit posterior también subido.

## Decisión y razón

- **El informe 009 se corrigió** para que la ruta aparezca solo como `<USUARIO>`.
- **El escaneo anterior falló** por dos razones: se ejecutó **antes** de escribir el informe 009 (que luego reintrodujo el texto), y buscaba el patrón genérico `C:\Users\`, no el nombre en sí. [VERIFICADO: orden de ejecución y contenido del informe]
- **Escaneo corregido**: `grep -rli '<USUARIO>'` sobre el árbol y `git log --all --oneline -S'<USUARIO>'` sobre el historial, más `git rev-list --all --objects` y variantes con `/` y codificación. [VERIFICADO: salidas abajo]
- **Sin reescritura**: el nombre sigue en `2e8dc40`; borrarlo de历史 requiere reescribir commits, prohibido por las reglas de esta entrega. Queda esperando decisión del usuario.
- **Engram**: se localizó la entrada `Evidencia Spike A y B registrada con sanitización` (ID 3040) y se actualizó su contenido con `<USUARIO>`; una búsqueda posterior no encontró coincidencias.
- **Exención formal**: `AGENTS.md` ahora declara que `spikes/**` son sondas descartables, pueden usar CommonJS y lógica de diagnóstico sin tests, y no modifican las reglas de `src/`. No se relaja nada en `src/`.
- **A3 (vía batchPlay)**: se agregó el botón «A3 vía batchPlay» con un descriptor `imageMode` y registro de tipo/valor de cada campo. La forma exacta del descriptor no está documentada, así que queda marcada SUPUESTO.
- **A4**: ticket 16 y ADR 0009 ya existían desde entregas anteriores; se confirmó su presencia.

## Fuentes

### VERIFICADO

- Salidas de `grep` y `git log -S` reproducidas abajo.
- `batchPlay` acepta descriptores con `_obj`, `_target` y parámetros — https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/batchplay
- La documentación no detalla el descriptor concreto de conversión a Bitmap — módulo `BitmapConversionType` de Adobe.
- Presencia de `.scratch/.../16-png-1bit-core-encoder.md` y `docs/adr/0009-codificador-png-1bit-puro-como-respaldo.md`.

### SUPUESTO

- Que el descriptor `imageMode` probado en A3 sea aceptado por Photoshop 2025; requiere evidencia del usuario.
- Que no existan otras copias del nombre en archivos binarios o fuera del repo; el escaneo cubre texto en git y en el árbol.

## Pruebas con salida completa

- Escaneo inicial:
  - `grep -rli '<USUARIO>' . --exclude-dir=.git ...` → `./docs/reports/009-evidencia-spikes-y-mejoras.md`.
  - `git rev-list --all --objects | grep -i '<USUARIO>'` → `SIN COINCIDENCIAS`.
  - `git log --all --oneline -S'<USUARIO>' -- .` → `2e8dc40 docs: record spike evidence and diagnostic changes`.
  - Coincidencias en parches → una sola línea del informe 009.
  - Variante con barras `/` → `SIN COINCIDENCIAS`.
- Tras la corrección: `grep -rli '<USUARIO>' . ...` → `SIN COINCIDENCIAS` en el árbol; `git log -S` sigue listando `2e8dc40` en el historial.
- Engram: entrada 3040 actualizada; `mem_search` por el nombre → `No memories found`.
- `node --check spikes/a-png-1bit/index.js` → `syntax OK`.
- Primer `gga run --no-cache` → `STATUS: FAILED`: GGA no reconoció la exención autodeclarada en el spike. Se formalizó en `AGENTS.md`.
- Segundo `gga run --no-cache` → `STATUS: PASSED`, confirmó exención, modal único, lotes `imaging` y unidades explícitas.
- `git commit -m "fix(privacy): sanitize username and formalize spike scope"` → hook `STATUS: PASSED`, `7 files changed, 140 insertions(+), 5 deletions(-)`; push `2e8dc40..4583056`.
- `git commit -m "chore: keep local skill registry untracked"` → `2 files changed, 118 deletions(-)`; push `4583056..14868c1`.
- `git ls-remote origin` → `14868c174d84917f6593c2fb42de6c3a0cda0ae4`.

## GGA real

El hook GGA real bloqueó el commit hasta que la exención de `spikes/**` quedó escrita en `AGENTS.md`, la fuente de verdad, en vez de solo en la cabecera del archivo. Después aprobó. No se usó `--no-verify`, no se reescribió historial y no hubo force-push.

## Riesgos y bloqueos

- El nombre real sigue en el contenido del commit histórico `2e8dc40`. Para eliminarlo haría falta reescribir historial y hacer force-push, explícitamente prohibido. Queda a decisión del usuario.
- `.atl/` volvió a quedar sin versionar; aparece brevemente en el commit `4583056` y se elimina del índice en `14868c1`. No se reescribió ese historial.
- A3 vía `batchPlay` no tiene evidencia de ejecución; el spike sigue pendiente.
- El repo es público: conviene no pegar más rutas locales sin sanitizar.

## Registro en Engram

Entradas creadas como evidencia:

- `Limpieza de nombre de usuario en repo público`
- `A3 batchPlay y A4 confirmado`
- `Exención de spikes formalizada en AGENTS.md`
- `Informe 010 registrado`

La entrada previa `Evidencia Spike A y B registrada con sanitización` (ID 3040) fue corregida para usar `<USUARIO>`.

## Qué debe hacer el usuario

1. Descargar el ZIP actualizado desde https://github.com/guigerdts/ScreenPlus (commit `14868c1` o posterior).
2. Decidir qué hacer con el commit histórico `2e8dc40`, que aún contiene el nombre real. Las opciones son dejarlo o autorizar expresamente una reescritura de historial; no se hizo nada sin esa decisión.
3. Ejecutar A3 vía `batchPlay` en Photoshop 2025 y pegar el resultado en el ticket 01.
4. Seguir con la evidencia pendiente del Spike B (RGB 8, CMYK 8 y gris 16) antes de cerrar los spikes.
