# Informe 011 — Copia acumulada, medianas del Spike B y auditoría

## Resumen

Se restauró y mejoró la salida de evidencia del Spike A: **Copiar resultados** vuelve a usar `navigator.clipboard.writeText`, se añadió **Guardar resultados en archivo** con selector de archivo, los resultados de todas las variantes se acumulan en un bloque copiable con tabla final, y toda ruta con nombre de usuario se sanitiza automáticamente a `<USUARIO>` antes de mostrar o copiar. El Spike B repite cada tamaño tres veces y reporta medianas de lectura, escritura y delta de memoria. Se guardó la evidencia del usuario en el ticket 02 con análisis de bytes por tesela y tesela por defecto abierta. Se auditó `.atl/` en el historial y se repitió la búsqueda de secretos en los commits posteriores al informe 005: sin credenciales reales. Ningún spike se marcó resuelto.

## Archivos y commits

- `e30ef132c01f3291967fa3b43ec63c02c81de144` — `feat(spikes): accumulate copyable results and median tile runs`; incluye:
  - `spikes/a-png-1bit/index.js`, `index.html`,
  - `spikes/b-teselas/index.js`,
  - `docs/spikes/A-export-1bit-png.md`,
  - `.scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md`.
- `docs/reports/011-copiar-resultados-y-medianas.md` — este informe, en commit posterior también subido.

## Decisiones y razón

- **Copia y respaldo**: portapapeles para pegar rápido y archivo `.txt` para no perder evidencia; ambos usan el mismo texto sanitizado.
- **Acumulación**: cada variante agrega una fila a una tabla final con conversión OK/error, profundidad IHDR, tipo de color, dpi según pHYs y píxeles distintos. Repetir una variante reemplaza su fila.
- **Sanitización automática**: se sustituyen rutas `C:\Users\<nombre>\`, `C:/Users/<nombre>/`, `/Users/<nombre>/`, `/home/<nombre>/` y correos por marcadores. Aplica a pantalla, portapapeles y archivo guardado. [VERIFICADO: implementación]
- **Medianas**: tres repeticiones por tamaño, con capa nueva y borrado entre repeticiones; se reporta mediana de lectura, escritura y delta de memoria para aislar caché. [VERIFICADO: implementación; evidencia pendiente del usuario]
- **Ticket 02**: la evidencia de gris 8 quedó íntegra; el análisis calcula bytes por tesela para gris 8, RGB 8, CMYK 8 y gris 16 y deja la tesela por defecto **ABIERTA** porque 1024 fue la más rápida pero faltan CMYK y 16 bits. [SUPUESTO: formatos no medidos]
- **Auditoría**: no se reescribió historial ni se hizo force-push; `.atl/` fue localizado en el commit donde se versionó brevemente, pero solo contiene rutas de skills locales y una palabra genérica «credentials» en una descripción.

## Fuentes

### VERIFICADO

- `navigator.clipboard.writeText` está disponible desde UXP 6.0 — https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Global%20Members/Data%20Transfers/Clipboard.md
- `getFileForSaving(name, {types})` y `File.write(data, {format})` están documentados — https://developer.adobe.com/photoshop/uxp/2022/uxp-api/reference-js/modules/uxp/persistent-file-storage/file
- Salidas de auditoría reproducidas abajo.

### SUPUESTO

- Que las medianas estabilicen la medición frente a la caché de Photoshop; requiere la nueva evidencia del usuario.
- Bytes por tesela de RGB, CMYK y gris 16: cálculo aritmético, formatos aún no medidos en Photoshop.
- Que no existan secretos en binarios o fuera del repo; la auditoría cubre texto en git y árbol actual.

## Pruebas con salida completa

- Auditoría de `.atl/` en `4583056`:
  - `.atl/.skill-registry.cache.json` → sin coincidencias.
  - `.atl/skill-registry.md` → coincidencias solo en rutas locales `/root/.config/opencode/skills/...` y `/root/.agents/skills/...`; sin nombre de usuario de Windows ni credenciales. La palabra «credentials» aparece en la descripción de la skill `wizard`, sin valor secreto.
- Búsqueda de secretos en `5a7a1eb..HEAD` (`git log --format='COMMIT %H' -p | grep ...`): coincidencias solo en texto sanitizado `C:\Users\<USUARIO>\...` del informe 009 y en la palabra «credentials» de la descripción de `wizard`; sin API keys, tokens, `ghp_`, `github_pat_`, `AKIA`, claves privadas ni credenciales `user:pass` en URL.
- `node --check` sobre ambos `index.js` → `syntax OK`.
- `gga run --no-cache` → `STATUS: PASSED`, verificó exención de `spikes/**`, modal único, lotes `imaging`, capas nuevas y unidades explícitas.
- `git commit -m "feat(spikes): accumulate copyable results and median tile runs"` → hook `STATUS: PASSED`, `5 files changed, 211 insertions(+), 117 deletions(-)`.
- `git push origin main` → `02c3d23..e30ef13 main -> main`.
- `git ls-remote origin` → `e30ef132c01f3291967fa3b43ec63c02c81de144`.
- No se ejecutaron los plugins: requieren el usuario.

## GGA real

El hook GGA real aprobó ambos spikes con la exención formalizada en `AGENTS.md`. Verificó que la copia y el guardado no introducen red, que el archivo se escribe en el selector del usuario, que las operaciones de píxeles siguen en lotes y que cada repetición del Spike B usa una capa nueva borrada al final dentro de un único estado de historial. No se usó `--no-verify`, no se reescribió historial y no hubo force-push.

## Riesgos y bloqueos

- Los spikes siguen pendientes: el A necesita una conversión `[OK]` y el B necesita medianas en RGB 8, CMYK 8 y gris 16.
- La tesela por defecto sigue abierta: 1024 fue la más rápida en la corrida de gris 8, pero no hay evidencia con CMYK/16 bits.
- `.atl/` contiene rutas locales absolutas de skills, pero no datos personales ni credenciales; se mantiene sin versionar.
- El commit histórico `2e8dc40` sigue conteniendo el nombre real; queda a decisión del usuario, sin reescritura.

## Registro en Engram

Entradas creadas como evidencia:

- `Botón copiar y guardado acumulado en Spike A`
- `Medianas de teselas en Spike B y evidencia gris 8`
- `Auditoría de .atl y secretos tras informe 005`
- `Informe 011 registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP actualizado desde https://github.com/guigerdts/ScreenPlus (commit `e30ef13` o posterior).
2. Ejecutar las variantes del Spike A y usar **Copiar resultados** o **Guardar resultados en archivo**; pegar el bloque en el ticket 01.
3. Ejecutar el Spike B en RGB 8, CMYK 8 y gris 16 y pegar las medianas en el ticket 02.
4. Decidir qué hacer con el commit histórico `2e8dc40`; no se reescribió historial sin autorización.
